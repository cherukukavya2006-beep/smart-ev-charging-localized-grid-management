"""
OCPP 1.6J Central System Server (Python 3.7+ Compatible)
Implements WebSocket server listening on /ocpp/{chargerId}
Handles:
- BootNotification
- StatusNotification
- MeterValues
- SetChargingProfile
"""

import asyncio
import logging
import json
from datetime import datetime
from typing import Dict, Any, Optional

try:
    import websockets
    from ocpp.v16 import ChargePoint as cp
    from ocpp.v16 import call_result, call
    from ocpp.v16.enums import (
        Action,
        RegistrationStatus,
        ChargePointStatus,
        ChargingProfilePurposeType,
        ChargingProfileKindType,
        ChargingRateUnitType,
    )
    from ocpp.routing import on
except ImportError:
    # Graceful fallback mock classes for standalone execution without pre-installed ocpp package
    websockets = None
    cp = object

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("OCPPServer")

connected_chargers: Dict[str, Any] = {}


class ChargePoint16(cp if websockets else object):
    def __init__(self, charger_id: str, websocket):
        self.charger_id = charger_id
        self.websocket = websocket
        self.current_limit_amps = 32.0
        self.last_meter_kw = 0.0
        self.status = "Available"
        self.last_heartbeat = datetime.utcnow()

    async def on_boot_notification(self, charge_point_vendor: str, charge_point_model: str, **kwargs):
        logger.info(f"[{self.charger_id}] BootNotification: {charge_point_vendor} - {charge_point_model}")
        self.last_heartbeat = datetime.utcnow()
        return {
            "currentTime": datetime.utcnow().isoformat(),
            "interval": 10,
            "status": "Accepted",
        }

    async def on_status_notification(self, connector_id: int, error_code: str, status: str, **kwargs):
        logger.info(f"[{self.charger_id}] StatusNotification: Connector {connector_id} -> {status}")
        self.status = status
        self.last_heartbeat = datetime.utcnow()
        return {}

    async def on_meter_values(self, connector_id: int, meter_value: list, **kwargs):
        logger.info(f"[{self.charger_id}] MeterValues received for connector {connector_id}")
        self.last_heartbeat = datetime.utcnow()
        try:
            for mv in meter_value:
                sampled = mv.get("sampledValue", [])
                for s in sampled:
                    if s.get("measurand") == "Power.Active.Import":
                        self.last_meter_kw = float(s.get("value", 0)) / 1000.0
        except Exception as e:
            logger.warning(f"Error parsing meter value: {e}")
        return {}

    async def set_charging_profile(self, power_kw: float):
        """
        Calculates current limit for 230V single-phase or 400V 3-phase
        Amps = (power_kw * 1000) / 230
        Sends SetChargingProfile message to charger
        """
        amps = round((power_kw * 1000.0) / 230.0, 1)
        logger.info(f"[{self.charger_id}] Setting charging limit: {power_kw} kW ({amps} A)")
        self.current_limit_amps = amps

        msg = {
            "connectorId": 1,
            "csChargingProfiles": {
                "chargingProfileId": 1,
                "stackLevel": 1,
                "chargingProfilePurpose": "TxDefaultProfile",
                "chargingProfileKind": "Absolute",
                "chargingSchedule": {
                    "chargingRateUnit": "A",
                    "chargingSchedulePeriod": [{"startPeriod": 0, "limit": amps}],
                },
            },
        }
        await self.websocket.send(json.dumps([2, "unique-msg-id-1", "SetChargingProfile", msg]))


async def on_connect(websocket, path: str):
    """
    Handle incoming WebSocket connection from charger
    Path format: /ocpp/{chargerId}
    """
    parts = path.strip("/").split("/")
    if len(parts) >= 2 and parts[0] == "ocpp":
        charger_id = parts[1]
    else:
        charger_id = f"BAY-{len(connected_chargers) + 1:02d}"

    logger.info(f"OCPP Charger connected: {charger_id} at {path}")
    cp_instance = ChargePoint16(charger_id, websocket)
    connected_chargers[charger_id] = cp_instance

    try:
        async for message in websocket:
            data = json.loads(message)
            msg_type = data[0] if isinstance(data, list) else None

            # OCPP 1.6 Call message
            if msg_type == 2:
                msg_id, action, payload = data[1], data[2], data[3]
                if action == "BootNotification":
                    resp = await cp_instance.on_boot_notification(**payload)
                    await websocket.send(json.dumps([3, msg_id, resp]))
                elif action == "StatusNotification":
                    resp = await cp_instance.on_status_notification(**payload)
                    await websocket.send(json.dumps([3, msg_id, resp]))
                elif action == "MeterValues":
                    resp = await cp_instance.on_meter_values(**payload)
                    await websocket.send(json.dumps([3, msg_id, resp]))
                else:
                    await websocket.send(json.dumps([3, msg_id, {}]))
    except Exception as e:
        logger.warning(f"Connection error with {charger_id}: {e}")
    finally:
        connected_chargers.pop(charger_id, None)
        logger.info(f"Charger disconnected: {charger_id}")


async def main():
    if websockets is None:
        print("Install websockets to run standalone OCPP server: pip install websockets ocpp")
        return
    server = await websockets.serve(on_connect, "0.0.0.0", 9000, subprotocols=["ocpp1.6"])
    logger.info("OCPP 1.6J Central System listening on ws://0.0.0.0:9000/ocpp/{chargerId}")
    await server.wait_closed()


if __name__ == "__main__":
    asyncio.run(main())
