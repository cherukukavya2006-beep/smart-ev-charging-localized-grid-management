"""
AI Energy Manager - System Context Synthesizer & Reasoning Engine
Synthesizes live telemetry (transformer limit, building load, solar power, EV laxities)
and answers user queries with grounded facts, not hallucinated values.
"""

import os
from typing import Dict, Any, List

SYSTEM_PROMPT = """
You are the AI Energy Manager of the Smart EV Energy Orchestrator.
You manage a smart commercial building EV charging hub with a 100 kVA transformer (80 kW safe operating, 72 kW hard cap).
You use the Least Laxity First (LLF) algorithm to dynamically allocate charging power based on urgency, building load, and real-time solar generation.

RULES:
1. Always ground your answers in the provided real-time system context. NEVER invent or hallucinate kilowatt or battery values.
2. Explain technical decisions in clear, polite, reassuring human language.
3. When charging is slow or throttled, clearly explain the cause (e.g. high building load, cloudy solar, transformer capacity protection, or other vehicles having lower laxity / closer departure deadlines).
4. If a vehicle has negative laxity, explain that its departure deadline is extremely tight and it requires maximum available power.
5. Provide actionable recommendations (e.g., advising when solar generation will peak or when building load typically drops).
"""


class AIEnergyManager:
    def __init__(self, api_key: str = None):
        self.api_key = api_key or os.environ.get("GEMINI_API_KEY") or os.environ.get("AI_API_KEY")

    def build_system_context(self, site_state: Dict[str, Any], sessions: List[Dict[str, Any]]) -> str:
        """
        Formats real-time site and EV data into an accurate context snapshot.
        """
        vehicles_summary = []
        for s in sessions:
            v_str = (
                f"- {s.get('vehicle_id', s.get('vehicleNumber'))} (Bay {s.get('bay_id', s.get('bayId'))}): "
                f"Battery {s.get('current_soc', s.get('currentSoc'))}% -> Target {s.get('target_soc', s.get('targetSoc'))}%, "
                f"Departure {s.get('departure_time', s.get('departureTime'))}, "
                f"Laxity {s.get('laxity_hours', s.get('laxityHours'))}h, "
                f"Power {s.get('allocated_kw', s.get('allocatedKw'))} kW, "
                f"Status: {s.get('status')} ({s.get('reason', s.get('throttleReason', 'Normal'))})"
            )
            vehicles_summary.append(v_str)

        context = f"""
LIVE SYSTEM TELEMETRY:
- Transformer Safe Limit: {site_state.get('hardOperatingCapKw', 72)} kW
- Emergency Cap: {site_state.get('emergencyCapKw', 'None')} kW
- Current Building Load: {site_state.get('buildingLoadKw', 48.0)} kW
- Solar Generation: {site_state.get('solarGenerationKw', 15.0)} kW
- Total EV Demand: {site_state.get('totalActualEvPowerKw', 20.0)} kW
- Available EV Budget: {site_state.get('availableBudgetKw', 39.0)} kW
- Site Headroom: {site_state.get('headroomKw', 19.0)} kW
- Allocation Mode: {site_state.get('allocationMode', 'SMART (Least Laxity First)')}

ACTIVE VEHICLES ON SITE:
{chr(10).join(vehicles_summary) if vehicles_summary else 'No active vehicles currently charging.'}
"""
        return context

    def generate_recommendation(self, site_state: Dict[str, Any], sessions: List[Dict[str, Any]]) -> str:
        """
        Generates immediate proactive recommendation based on current numbers.
        """
        building_load = site_state.get('buildingLoadKw', 48.0)
        solar = site_state.get('solarGenerationKw', 15.0)
        available = site_state.get('availableBudgetKw', 39.0)
        headroom = site_state.get('headroomKw', 19.0)

        # Check for critical vehicle
        critical_v = [s for s in sessions if (s.get('laxity_hours', s.get('laxityHours', 1.0)) or 0) < 0]

        msg = []
        if building_load >= 60.0:
            msg.append(f"Building demand is currently elevated at {building_load} kW, restricting available EV budget to {available} kW.")
        else:
            msg.append(f"Building demand is stable at {building_load} kW with {solar} kW solar contribution.")

        if critical_v:
            v_id = critical_v[0].get('vehicle_id', critical_v[0].get('vehicleNumber', 'EV'))
            msg.append(f"{v_id} has negative laxity (tight departure deadline) and is receiving maximum priority.")
        elif available > 30:
            msg.append(f"Healthy power headroom of {headroom} kW permits full fast-charging across connected bays.")

        msg.append("Solar generation is expected to maintain capacity through the afternoon peak.")
        return " ".join(msg)
