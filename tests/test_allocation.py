"""
Automated Test Suite for Smart EV Energy Orchestrator
Tests all core safety rules, Least Laxity First prioritization, and ramp constraints.
Compatible with Python 3.7+ (pytest or python unittest)
"""

import unittest
from allocation_engine.least_laxity import (
    LeastLaxityEngine,
    VehicleChargeRequest,
    AllocationResult,
)


class TestSmartEVOrchestrator(unittest.TestCase):

    def test_01_budget_calculation(self):
        """Verify: Available budget = Transformer limit - Building load + Solar"""
        budget = LeastLaxityEngine.calculate_budget(
            transformer_limit_kw=72.0,
            building_load_kw=48.0,
            solar_generation_kw=12.0
        )
        self.assertEqual(budget, 36.0)

    def test_02_emergency_power_cap(self):
        """Verify: Emergency power cap immediately clamps effective limit"""
        budget = LeastLaxityEngine.calculate_budget(
            transformer_limit_kw=72.0,
            building_load_kw=40.0,
            solar_generation_kw=10.0,
            emergency_cap_kw=55.0
        )
        # Effective limit is 55 kW. Budget = 55 - 40 + 10 = 25 kW
        self.assertEqual(budget, 25.0)

    def test_03_laxity_calculation(self):
        """Verify: Laxity = hours_to_departure - (energy_needed / (max_rate * 0.9))"""
        # Battery: 60 kWh, current: 20%, target: 80% -> 36 kWh needed
        # max_rate = 7.4 kW -> 7.4 * 0.9 = 6.66 kW effective
        # time_needed = 36 / 6.66 = 5.405 hours
        # hours_to_departure = 6.0 hours -> laxity = 6.0 - 5.405 = ~0.595 hours
        req = VehicleChargeRequest(
            vehicle_id="EV-01",
            current_soc=20.0,
            target_soc=80.0,
            battery_kwh=60.0,
            hours_to_departure=6.0,
            max_rate_kw=7.4,
            prev_allocated_kw=0.0
        )
        results = LeastLaxityEngine.allocate_smart([req], available_budget_kw=20.0)
        self.assertAlmostEqual(results[0].laxity_hours, 0.6, places=1)
        self.assertFalse(results[0].is_critical)

    def test_04_negative_laxity_urgency_prioritization(self):
        """Verify: Vehicle with negative laxity is prioritized over high laxity vehicle"""
        # EV-URGENT: 20% to 90%, 1 hour to departure -> impossible, negative laxity
        # EV-RELAXED: 60% to 80%, 8 hours to departure -> large laxity
        v_urgent = VehicleChargeRequest(
            vehicle_id="EV-URGENT",
            current_soc=20.0,
            target_soc=90.0,
            battery_kwh=60.0,
            hours_to_departure=1.0,
            max_rate_kw=7.4,
            prev_allocated_kw=0.0
        )
        v_relaxed = VehicleChargeRequest(
            vehicle_id="EV-RELAXED",
            current_soc=60.0,
            target_soc=80.0,
            battery_kwh=60.0,
            hours_to_departure=8.0,
            max_rate_kw=7.4,
            prev_allocated_kw=0.0
        )
        # Tight budget of only 5.0 kW
        results = LeastLaxityEngine.allocate_smart([v_relaxed, v_urgent], available_budget_kw=5.0)
        res_map = {r.vehicle_id: r for r in results}

        self.assertTrue(res_map["EV-URGENT"].is_critical)
        # Urgent vehicle must get power, relaxed vehicle is suspended or throttled
        self.assertGreater(res_map["EV-URGENT"].allocated_kw, res_map["EV-RELAXED"].allocated_kw)

    def test_05_minimum_charging_power_cutoff(self):
        """Verify: Allocation below 1.4 kW / 6A cutoff is set to 0 kW"""
        v1 = VehicleChargeRequest(
            vehicle_id="EV-01",
            current_soc=50.0,
            target_soc=80.0,
            battery_kwh=60.0,
            hours_to_departure=4.0,
            max_rate_kw=7.4,
            prev_allocated_kw=0.0
        )
        # Only 1.0 kW available (below 1.4 kW minimum)
        results = LeastLaxityEngine.allocate_smart([v1], available_budget_kw=1.0)
        self.assertEqual(results[0].allocated_kw, 0.0)
        self.assertIn("1.4 kW cutoff", results[0].reason)

    def test_06_ramp_limiting_rule(self):
        """Verify: Maximum change per cycle is capped at 1.5 kW"""
        # Starting from 0.0 kW, available budget is 7.4 kW
        v1 = VehicleChargeRequest(
            vehicle_id="EV-01",
            current_soc=20.0,
            target_soc=80.0,
            battery_kwh=60.0,
            hours_to_departure=2.0,
            max_rate_kw=7.4,
            prev_allocated_kw=0.0
        )
        results = LeastLaxityEngine.allocate_smart([v1], available_budget_kw=7.4)
        # Should ramp up by maximum 1.5 kW in first cycle
        self.assertLessEqual(results[0].allocated_kw, 1.5)

    def test_07_solar_responsiveness(self):
        """Verify: Increasing solar increases available EV budget"""
        base_budget = LeastLaxityEngine.calculate_budget(72.0, 50.0, 5.0)
        high_solar_budget = LeastLaxityEngine.calculate_budget(72.0, 50.0, 20.0)
        self.assertEqual(high_solar_budget - base_budget, 15.0)

    def test_08_building_load_responsiveness(self):
        """Verify: Increasing building load decreases available EV budget"""
        low_load_budget = LeastLaxityEngine.calculate_budget(72.0, 30.0, 10.0)
        high_load_budget = LeastLaxityEngine.calculate_budget(72.0, 60.0, 10.0)
        self.assertEqual(low_load_budget - high_load_budget, 30.0)

    def test_09_stale_charger_safety(self):
        """Verify: Stale charger does not drop to 0 and does not cause unsafe reallocation"""
        v_stale = VehicleChargeRequest(
            vehicle_id="EV-STALE",
            current_soc=40.0,
            target_soc=80.0,
            battery_kwh=60.0,
            hours_to_departure=3.0,
            max_rate_kw=7.4,
            prev_allocated_kw=6.0,
            is_stale=True
        )
        results = LeastLaxityEngine.allocate_smart([v_stale], available_budget_kw=20.0)
        # Must retain last known safe power (6.0 kW)
        self.assertEqual(results[0].allocated_kw, 6.0)
        self.assertIn("telemetry stale", results[0].reason)

    def test_10_transformer_safety_budget_never_exceeded(self):
        """Verify: Total allocated power never exceeds available budget"""
        vehicles = [
            VehicleChargeRequest(f"EV-{i}", 20.0, 90.0, 60.0, 1.5 + i, 7.4, 3.0)
            for i in range(5)
        ]
        budget = 18.0
        results = LeastLaxityEngine.allocate_smart(vehicles, available_budget_kw=budget)
        total_allocated = sum(r.allocated_kw for r in results)
        self.assertLessEqual(total_allocated, budget + 0.05)


if __name__ == "__main__":
    unittest.main()
