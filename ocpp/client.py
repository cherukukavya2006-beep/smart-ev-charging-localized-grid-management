"""
Prototype OCPP Charge Point (Laptop / Terminal Simulator)
Clearly labeled: Prototype OCPP Charge Point

Connects to the Smart EV Energy Orchestrator OCPP 1.6J WebSocket server:
1. Connects to ws://localhost:9000/ocpp/BAY-01 (or via REST bridge)
2. Sends BootNotification
3. Sends StatusNotification (Preparing -> Charging)
4. Streams MeterValues (Power.Active.Import) every 5 seconds
5. Receives SetChargingProfile with Amp limit
6. Adjusts simulated charging power according to received limit
"""

import asyncio
import json
import logging
import random
import sys
import time

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] Prototype-OCPP: %(message)s"
)
logger = logging.getLogger("PrototypeCharger")

try:
    import websockets
except ImportError:
    websockets = None


async def run_prototype_charger(charger_id: str = "BAY-01", server_url: str = "ws://localhost:9000/ocpp/BAY-01"):
    print("=" * 65)
    print(f"  ⚡ SMART EV ENERGY ORCHESTRATOR - PROTOTYPE OCPP CHARGE POINT")
    print(f"  Hardware Simulation: {charger_id}")
    print(f"  Connecting to Central System: {server_url}")
    print("=" * 65)

    if websockets is None:
        logger.warning("Package 'websockets' not installed. Simulation fallback mode active.")
        return

    current_limit_amps = 32.0  # Default 32A (7.4 kW)
    actual_power_kw = 0.0

    while True:
        try:
            async with websockets.connect(server_url, subprotocols=["ocpp1.6"]) as ws:
                logger.info(f"Connected to Central System as {charger_id}")

                # 1. Send BootNotification
                boot_msg = [
                    2,
                    "boot-001",
                    "BootNotification",
                    {
                        "chargePointVendor": "SmartEV-Labs",
                        "chargePointModel": "EcoCharge-7.4kW",
                        "chargePointSerialNumber": f"SN-{charger_id}-2026",
                        "firmwareVersion": "v2.4.1",
                    },
                ]
                await ws.send(json.dumps(boot_msg))
                resp = await ws.recv()
                logger.info(f"BootResponse: {resp}")

                # 2. Send StatusNotification
                status_msg = [
                    2,
                    "stat-001",
                    "StatusNotification",
                    {
                        "connectorId": 1,
                        "errorCode": "NoError",
                        "status": "Charging",
                    },
                ]
                await ws.send(json.dumps(status_msg))
                await ws.recv()

                # 3. Continuous Meter Values Loop
                meter_id = 100
                while True:
                    meter_id += 1
                    voltage = 230.0 + random.uniform(-2.0, 2.0)
                    actual_power_kw = round((voltage * current_limit_amps) / 1000.0, 2)

                    mv_msg = [
                        2,
                        f"mv-{meter_id}",
                        "MeterValues",
                        {
                            "connectorId": 1,
                            "meterValue": [
                                {
                                    "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                                    "sampledValue": [
                                        {
                                            "value": str(int(actual_power_kw * 1000)),
                                            "context": "Sample.Periodic",
                                            "format": "Raw",
                                            "measurand": "Power.Active.Import",
                                            "unit": "W",
                                        },
                                        {
                                            "value": str(round(current_limit_amps, 1)),
                                            "measurand": "Current.Import",
                                            "unit": "A",
                                        },
                                        {
                                            "value": str(round(voltage, 1)),
                                            "measurand": "Voltage",
                                            "unit": "V",
                                        }
                                    ],
                                }
                            ],
                        },
                    ]
                    await ws.send(json.dumps(mv_msg))
                    logger.info(f"Sent MeterValues: {actual_power_kw} kW | Current: {current_limit_amps} A | Voltage: {round(voltage, 1)} V")

                    # Check for incoming SetChargingProfile messages
                    try:
                        reply = await asyncio.wait_for(ws.recv(), timeout=5.0)
                        data = json.loads(reply)
                        if isinstance(data, list) and len(data) >= 3 and data[2] == "SetChargingProfile":
                            msg_id = data[1]
                            payload = data[3]
                            schedule = payload.get("csChargingProfiles", {}).get("chargingSchedule", {})
                            periods = schedule.get("chargingSchedulePeriod", [])
                            if periods:
                                new_limit = float(periods[0].get("limit", current_limit_amps))
                                logger.info(f"⚡ RECEIVED SET CHARGING PROFILE LIMIT: {new_limit} A (Old: {current_limit_amps} A)")
                                current_limit_amps = new_limit
                            # Send call result
                            await ws.send(json.dumps([3, msg_id, {"status": "Accepted"}]))
                    except asyncio.TimeoutError:
                        pass

        except Exception as e:
            logger.warning(f"Connection lost ({e}). Reconnecting in 5 seconds...")
            await asyncio.sleep(5)


if __name__ == "__main__":
    charger_name = sys.argv[1] if len(sys.argv) > 1 else "BAY-01"
    asyncio.run(run_prototype_charger(charger_name))
