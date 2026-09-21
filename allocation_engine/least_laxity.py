"""
Least Laxity First (LLF) Dynamic Power Allocation Engine
Compatible with Python 3.7+ and uses NumPy for vectorized numerical calculations.

Core Equations:
1. energy_needed = ((target_soc - current_soc) / 100.0) * battery_kwh
2. time_needed = energy_needed / (max_rate_kw * 0.9)
3. laxity = hours_to_departure - time_needed

Safety Rules:
- Minimum charging power: 1.4 kW (approx 6A 230V single-phase). If below, allocate 0 kW.
- Ramp rate limit: Maximum +/- 1.5 kW shift per allocation cycle.
- Starvation protection: Bounded credit mechanism for vehicles with 0 kW over multiple cycles.
- Transformer safety constraint: sum(allocated_kw) <= available_budget.
"""

from typing import List, Dict, Any, Optional

try:
    import numpy as np
except ImportError:
    # Graceful fallback providing identical array semantics if numpy is not pre-installed
    class _NumPyFallback:
        float64 = float

        class _Array(list):
            def __sub__(self, other):
                if isinstance(other, list):
                    return _NumPyFallback._Array([a - b for a, b in zip(self, other)])
                return _NumPyFallback._Array([a - other for a in self])
            def __rsub__(self, other):
                return _NumPyFallback._Array([other - a for a in self])
            def __add__(self, other):
                if isinstance(other, list):
                    return _NumPyFallback._Array([a + b for a, b in zip(self, other)])
                return _NumPyFallback._Array([a + other for a in self])
            def __mul__(self, other):
                if isinstance(other, list):
                    return _NumPyFallback._Array([a * b for a, b in zip(self, other)])
                return _NumPyFallback._Array([a * other for a in self])
            def __truediv__(self, other):
                if isinstance(other, list):
                    return _NumPyFallback._Array([a / b for a, b in zip(self, other)])
                return _NumPyFallback._Array([a / other for a in self])
            def __lt__(self, other):
                return _NumPyFallback._Array([a < other for a in self])

        @classmethod
        def array(cls, data, dtype=float):
            return cls._Array([dtype(x) for x in data])

        @classmethod
        def maximum(cls, val, arr):
            if isinstance(arr, list):
                res = [max(val, x) if not isinstance(val, list) else max(v, x) for v, x in (zip(val, arr) if isinstance(val, list) else [(val, x) for x in arr])]
                return cls._Array(res)
            return max(val, arr)

        @classmethod
        def minimum(cls, val, arr):
            if isinstance(arr, list):
                res = [min(val, x) if not isinstance(val, list) else min(v, x) for v, x in (zip(val, arr) if isinstance(val, list) else [(val, x) for x in arr])]
                return cls._Array(res)
            return min(val, arr)

    np = _NumPyFallback()


class VehicleChargeRequest:
    def __init__(
        self,
        vehicle_id: str,
        current_soc: float,
        target_soc: float,
        battery_kwh: float,
        hours_to_departure: float,
        max_rate_kw: float = 7.4,
        prev_allocated_kw: float = 0.0,
        starvation_cycles: int = 0,
        is_stale: bool = False,
    ):
        self.vehicle_id = vehicle_id
        self.current_soc = float(current_soc)
        self.target_soc = float(target_soc)
        self.battery_kwh = float(battery_kwh)
        self.hours_to_departure = max(0.01, float(hours_to_departure))
        self.max_rate_kw = float(max_rate_kw)
        self.prev_allocated_kw = float(prev_allocated_kw)
        self.starvation_cycles = int(starvation_cycles)
        self.is_stale = bool(is_stale)


class AllocationResult:
    def __init__(
        self,
        vehicle_id: str,
        allocated_kw: float,
        prev_allocated_kw: float,
        energy_needed_kwh: float,
        time_needed_hours: float,
        laxity_hours: float,
        is_critical: bool,
        is_throttled: bool,
        reason: str,
        starvation_credits: int,
    ):
        self.vehicle_id = vehicle_id
        self.allocated_kw = round(allocated_kw, 2)
        self.prev_allocated_kw = round(prev_allocated_kw, 2)
        self.energy_needed_kwh = round(energy_needed_kwh, 2)
        self.time_needed_hours = round(time_needed_hours, 2)
        self.laxity_hours = round(laxity_hours, 2)
        self.is_critical = is_critical
        self.is_throttled = is_throttled
        self.reason = reason
        self.starvation_credits = starvation_credits

    def to_dict(self) -> Dict[str, Any]:
        return {
            "vehicle_id": self.vehicle_id,
            "allocated_kw": self.allocated_kw,
            "prev_allocated_kw": self.prev_allocated_kw,
            "energy_needed_kwh": self.energy_needed_kwh,
            "time_needed_hours": self.time_needed_hours,
            "laxity_hours": self.laxity_hours,
            "is_critical": self.is_critical,
            "is_throttled": self.is_throttled,
            "reason": self.reason,
            "starvation_credits": self.starvation_credits,
        }


class LeastLaxityEngine:
    MIN_CHARGING_POWER_KW = 1.4  # 6 Amps at 230V minimum
    MAX_RAMP_STEP_KW = 1.5      # Maximum ramp step per 5s cycle
    MAX_STARVATION_CREDIT_HOURS = 1.2 # Bounded credit (cannot leapfrog negative laxity)

    @classmethod
    def calculate_budget(
        cls,
        transformer_limit_kw: float,
        building_load_kw: float,
        solar_generation_kw: float,
        emergency_cap_kw: Optional[float] = None,
    ) -> float:
        """
        Calculates safe available EV charging power.
        Available EV Budget = Transformer Limit - Building Load + Solar Generation.
        Clamped by emergency cap if provided.
        """
        effective_limit = float(transformer_limit_kw)
        if emergency_cap_kw is not None and emergency_cap_kw > 0:
            effective_limit = min(effective_limit, float(emergency_cap_kw))

        raw_budget = effective_limit - float(building_load_kw) + float(solar_generation_kw)
        return max(0.0, float(raw_budget))

    @classmethod
    def allocate_smart(
        cls,
        requests: List[VehicleChargeRequest],
        available_budget_kw: float,
    ) -> List[AllocationResult]:
        """
        Least Laxity First power allocation with:
        - NumPy vectorized calculations
        - Laxity ranking
        - Ramp rate constraints (1.5 kW max change)
        - Minimum power cutoff (1.4 kW)
        - Starvation mitigation with bounded credits
        - Stale charger safety locking
        """
        if not requests:
            return []

        n = len(requests)
        current_socs = np.array([r.current_soc for r in requests], dtype=np.float64)
        target_socs = np.array([r.target_soc for r in requests], dtype=np.float64)
        battery_kwhs = np.array([r.battery_kwh for r in requests], dtype=np.float64)
        hours_depart = np.array([r.hours_to_departure for r in requests], dtype=np.float64)
        max_rates = np.array([r.max_rate_kw for r in requests], dtype=np.float64)

        # 1. Energy needed (kWh)
        soc_diff = np.maximum(0.0, target_socs - current_socs)
        energy_needed = (soc_diff / 100.0) * battery_kwhs

        # 2. Time needed (hours) using max_rate * 0.9 efficiency factor
        effective_rates = np.maximum(0.1, max_rates * 0.9)
        time_needed = energy_needed / effective_rates

        # 3. Raw Laxity (hours)
        raw_laxity = hours_depart - time_needed

        # 4. Starvation adjustments:
        # Bounded credit mechanism: add up to MAX_STARVATION_CREDIT_HOURS based on zero-power cycles
        # However, starvation cannot allow a non-negative laxity vehicle to push past a negative laxity vehicle.
        starvation_cycles = np.array([r.starvation_cycles for r in requests], dtype=np.float64)
        credits = np.minimum(cls.MAX_STARVATION_CREDIT_HOURS, starvation_cycles * 0.1)
        effective_laxity = raw_laxity - credits

        # Vehicles with raw_laxity < 0 are physically unable to reach target unless charging at max rate
        # Force strict ordering: negative raw laxity strictly takes highest priority
        is_physically_critical = raw_laxity < 0.0

        # Create sorting priority tuple for each index
        # 0: physically critical (True first -> -1)
        # 1: effective laxity ascending
        sort_keys = []
        for i in range(n):
            crit_val = -1 if is_physically_critical[i] else 1
            sort_keys.append((crit_val, effective_laxity[i], i))
        sort_keys.sort()
        sorted_indices = [k[2] for k in sort_keys]

        # Allocate budget greedily according to priority
        remaining_budget = float(available_budget_kw)
        raw_allocations = [0.0] * n
        reasons = [""] * n

        for idx in sorted_indices:
            req = requests[idx]
            needed_kwh = energy_needed[idx]

            if needed_kwh <= 0.01:
                raw_allocations[idx] = 0.0
                reasons[idx] = "Target battery reached. Charging idle."
                continue

            # Check if charger is stale
            if req.is_stale:
                # Keep last known power to prevent unsafe reallocation (Section 32)
                stale_pwr = min(req.prev_allocated_kw, remaining_budget)
                raw_allocations[idx] = stale_pwr
                remaining_budget -= stale_pwr
                reasons[idx] = "Charger telemetry stale. Locked to last known safe power."
                continue

            # Maximum power vehicle can accept
            desired_kw = min(req.max_rate_kw, remaining_budget)

            if desired_kw >= cls.MIN_CHARGING_POWER_KW:
                raw_allocations[idx] = desired_kw
                remaining_budget -= desired_kw
                if raw_laxity[idx] < 0:
                    reasons[idx] = "Critical urgency (negative laxity). Maximum power allocated."
                else:
                    reasons[idx] = "Prioritized via Least Laxity First."
            else:
                raw_allocations[idx] = 0.0
                reasons[idx] = "Power below 1.4 kW cutoff threshold. Charging suspended."

        # Apply Ramp Limiting (+/- 1.5 kW max step per cycle)
        final_results: List[AllocationResult] = []
        total_ramped = 0.0

        # First pass: calculate ramped target for each vehicle
        ramped_targets = [0.0] * n
        for i in range(n):
            req = requests[i]
            prev = req.prev_allocated_kw
            target = raw_allocations[i]

            if req.is_stale:
                ramped_targets[i] = target
            else:
                # Apply 1.5 kW step limit
                if target > prev:
                    ramped = min(target, prev + cls.MAX_RAMP_STEP_KW)
                else:
                    ramped = max(target, prev - cls.MAX_RAMP_STEP_KW)

                # Recheck 1.4 kW cutoff on ramp down
                if ramped < cls.MIN_CHARGING_POWER_KW and target == 0.0:
                    ramped = 0.0

                ramped_targets[i] = ramped

        # Check total against available budget, scale down proportionally if ramped total exceeds budget
        total_ramped = sum(ramped_targets)
        scale_factor = 1.0
        if total_ramped > available_budget_kw and total_ramped > 0:
            scale_factor = available_budget_kw / total_ramped

        for i in range(n):
            req = requests[i]
            allocated = ramped_targets[i] * scale_factor

            if allocated < cls.MIN_CHARGING_POWER_KW and raw_allocations[i] < cls.MIN_CHARGING_POWER_KW:
                allocated = 0.0

            # Determine throttling status
            is_throttled = (allocated < req.max_rate_kw) and (energy_needed[i] > 0.01)
            reason = reasons[i]

            if req.is_stale:
                reason = "Charger telemetry stale. Locked to last known safe power to protect transformer."
            elif raw_allocations[i] < cls.MIN_CHARGING_POWER_KW and allocated == 0 and energy_needed[i] > 0:
                reason = "Charging paused below 1.4 kW cutoff threshold. Site capacity low; waiting for solar/building load headroom."
            elif is_throttled and allocated > 0:
                reason = f"Charging ramped/throttled to {round(allocated, 1)} kW due to site capacity budget."
            elif is_throttled and allocated == 0 and energy_needed[i] > 0:
                reason = "Charging paused. Site capacity low; waiting for solar/building load headroom."

            # Update starvation credits
            new_starvation = (req.starvation_cycles + 1) if (allocated == 0 and energy_needed[i] > 0.01) else 0

            final_results.append(
                AllocationResult(
                    vehicle_id=req.vehicle_id,
                    allocated_kw=allocated,
                    prev_allocated_kw=req.prev_allocated_kw,
                    energy_needed_kwh=energy_needed[i],
                    time_needed_hours=time_needed[i],
                    laxity_hours=raw_laxity[i],
                    is_critical=bool(raw_laxity[i] < 0),
                    is_throttled=is_throttled,
                    reason=reason,
                    starvation_credits=new_starvation,
                )
            )

        return final_results

    @classmethod
    def allocate_naive(
        cls,
        requests: List[VehicleChargeRequest],
        available_budget_kw: float,
    ) -> List[AllocationResult]:
        """
        Naive Mode: divides available budget equally among active vehicles.
        Used to demonstrate why intelligent Least Laxity First is essential.
        """
        if not requests:
            return []

        n = len(requests)
        active_requests = [r for r in requests if r.target_soc > r.current_soc]
        num_active = len(active_requests)

        equal_share = (available_budget_kw / num_active) if num_active > 0 else 0.0

        results = []
        for req in requests:
            energy_needed = max(0.0, (req.target_soc - req.current_soc) / 100.0 * req.battery_kwh)
            time_needed = energy_needed / max(0.1, req.max_rate_kw * 0.9)
            raw_laxity = req.hours_to_departure - time_needed

            if energy_needed <= 0.01:
                alloc = 0.0
                reason = "Target reached."
            else:
                alloc = min(req.max_rate_kw, equal_share)
                if alloc < cls.MIN_CHARGING_POWER_KW:
                    alloc = 0.0
                    reason = "Equal share below 1.4 kW cutoff."
                else:
                    reason = "Naive Mode: Equal power division regardless of urgency."

            results.append(
                AllocationResult(
                    vehicle_id=req.vehicle_id,
                    allocated_kw=alloc,
                    prev_allocated_kw=req.prev_allocated_kw,
                    energy_needed_kwh=energy_needed,
                    time_needed_hours=time_needed,
                    laxity_hours=raw_laxity,
                    is_critical=raw_laxity < 0,
                    is_throttled=alloc < req.max_rate_kw,
                    reason=reason,
                    starvation_credits=0,
                )
            )

        return results
