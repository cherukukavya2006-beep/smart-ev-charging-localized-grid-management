"""
Solar Irradiance & Generation Service
Integrates Open-Meteo Solar API (free, no API key required)
Converts solar irradiance (W/m^2) to kW power:
  solar_power = (irradiance / 1000.0) * solar_array_capacity_kw * efficiency
"""

import os
import logging
from datetime import datetime
from typing import Dict, List, Any
import requests

logger = logging.getLogger("SolarService")


class SolarService:
    def __init__(
        self,
        latitude: float = 17.3850, # Hyderabad / tech hub default (or user site)
        longitude: float = 78.4867,
        array_capacity_kw: float = 35.0, # 35 kW rooftop solar PV system
        system_efficiency: float = 0.85, # 85% inverter/loss efficiency
    ):
        self.latitude = latitude
        self.longitude = longitude
        self.array_capacity_kw = array_capacity_kw
        self.efficiency = system_efficiency
        self.api_url = os.environ.get("OPENMETEO_API_URL", "https://api.open-meteo.com/v1/forecast")

    def fetch_current_and_forecast(self) -> Dict[str, Any]:
        """
        Fetches direct_normal_irradiance, diffuse_radiation, and global horizontal irradiance (GHI)
        from Open-Meteo and computes solar power output and 12-hour forecast.
        """
        try:
            params = {
                "latitude": self.latitude,
                "longitude": self.longitude,
                "hourly": "shortwave_radiation,direct_normal_irradiance,temperature_2m,cloudcover",
                "current_weather": "true",
                "timezone": "auto",
            }
            resp = requests.get(self.api_url, params=params, timeout=5)
            if resp.status_code == 200:
                data = resp.json()
                hourly = data.get("hourly", {})
                times = hourly.get("time", [])
                radiation = hourly.get("shortwave_radiation", [])
                temperatures = hourly.get("temperature_2m", [])
                clouds = hourly.get("cloudcover", [])

                current_hour_idx = datetime.now().hour
                current_irradiance = radiation[current_hour_idx] if current_hour_idx < len(radiation) else 450.0

                # Convert W/m^2 to kW output
                current_solar_kw = (current_irradiance / 1000.0) * self.array_capacity_kw * self.efficiency
                current_solar_kw = round(max(0.0, min(self.array_capacity_kw, current_solar_kw)), 2)

                # Build 12-hour forecast
                forecast_list: List[Dict[str, Any]] = []
                start_idx = max(0, current_hour_idx - 1)
                for i in range(start_idx, min(len(times), start_idx + 12)):
                    irr = radiation[i] if i < len(radiation) else 0.0
                    kw = round((irr / 1000.0) * self.array_capacity_kw * self.efficiency, 2)
                    time_str = times[i].split("T")[-1] if "T" in times[i] else times[i]
                    forecast_list.append({
                        "time": time_str,
                        "powerKw": kw,
                        "irradianceWm2": irr,
                        "isPeak": kw > (self.array_capacity_kw * 0.5),
                    })

                return {
                    "source": "Open-Meteo API",
                    "irradianceWm2": round(current_irradiance, 1),
                    "solarPowerKw": current_solar_kw,
                    "arrayCapacityKw": self.array_capacity_kw,
                    "efficiency": self.efficiency,
                    "temperatureC": temperatures[current_hour_idx] if current_hour_idx < len(temperatures) else 28.0,
                    "cloudCoverPercent": clouds[current_hour_idx] if current_hour_idx < len(clouds) else 15,
                    "forecast": forecast_list,
                }
        except Exception as e:
            logger.warning(f"Open-Meteo API unavailable or error ({e}); using physics model simulation.")

        # Robust physics curve fallback: solar bell curve peaked at 13:00
        hour = datetime.now().hour
        peak_hour = 13.0
        # Gaussian bell curve approximation
        import math
        diff = abs(hour - peak_hour)
        irradiance = max(0.0, 850.0 * math.exp(-0.15 * (diff ** 2))) if 6 <= hour <= 18 else 0.0
        solar_kw = round((irradiance / 1000.0) * self.array_capacity_kw * self.efficiency, 2)

        # Build fallback forecast
        forecast_list = []
        for h in range(max(6, hour), min(21, hour + 12)):
            irr = max(0.0, 850.0 * math.exp(-0.15 * ((h - peak_hour) ** 2)))
            kw = round((irr / 1000.0) * self.array_capacity_kw * self.efficiency, 2)
            forecast_list.append({
                "time": f"{h:02d}:00",
                "powerKw": kw,
                "irradianceWm2": round(irr, 1),
                "isPeak": kw > (self.array_capacity_kw * 0.5),
            })

        return {
            "source": "Solar Physics Simulation",
            "irradianceWm2": round(irradiance, 1),
            "solarPowerKw": solar_kw,
            "arrayCapacityKw": self.array_capacity_kw,
            "efficiency": self.efficiency,
            "temperatureC": 29.5,
            "cloudCoverPercent": 10,
            "forecast": forecast_list,
        }
