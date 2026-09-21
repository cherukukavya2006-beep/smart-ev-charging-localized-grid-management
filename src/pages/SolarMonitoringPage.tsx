import React from "react";
import { Sun, CloudSun, Zap, TrendingUp, Sparkles, Compass, ShieldCheck, Thermometer, Cloud } from "lucide-react";
import { SitePowerState, SolarForecastPoint } from "../types";
import { PowerGauge } from "../components/PowerGauge";

interface SolarMonitoringPageProps {
  siteState: SitePowerState;
  solarForecast: SolarForecastPoint[];
}

export const SolarMonitoringPage: React.FC<SolarMonitoringPageProps> = ({
  siteState,
  solarForecast,
}) => {
  // Default forecast if empty
  const defaultForecast: SolarForecastPoint[] = [
    { time: "10:00", powerKw: 14.5, irradianceWm2: 480, isPeak: false },
    { time: "11:00", powerKw: 19.8, irradianceWm2: 660, isPeak: true },
    { time: "12:00", powerKw: 24.2, irradianceWm2: 810, isPeak: true },
    { time: "13:00", powerKw: 26.5, irradianceWm2: 890, isPeak: true },
    { time: "14:00", powerKw: 23.0, irradianceWm2: 770, isPeak: true },
    { time: "15:00", powerKw: 17.5, irradianceWm2: 590, isPeak: false },
    { time: "16:00", powerKw: 11.2, irradianceWm2: 380, isPeak: false },
    { time: "17:00", powerKw: 5.4, irradianceWm2: 180, isPeak: false },
  ];

  const forecast = solarForecast.length > 0 ? solarForecast : defaultForecast;
  const maxKw = 35.0;

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sun className="w-4 h-4 text-sky-700" />
            <span className="text-xs font-mono font-bold text-sky-800 uppercase tracking-wider">
              Open-Meteo Solar Radiance Model
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
            Rooftop Solar PV Microgrid Integration
          </h1>
          <p className="text-xs text-stone-600 mt-1">
            Directly expands transformer EV capacity using formula:{" "}
            <code className="text-sky-800 font-mono bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200">
              solar_power = (irradiance / 1000) × 35 kW × 0.85 efficiency
            </code>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200/70 text-right">
            <span className="text-[11px] text-stone-500 block font-medium">Current Generation</span>
            <span className="text-2xl font-extrabold font-mono text-sky-700">
              {siteState.solarGenerationKw.toFixed(1)} kW
            </span>
          </div>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 bg-white border border-stone-200/80 rounded-2xl shadow-xs space-y-2">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
            Solar PV Array Specification
          </span>
          <div className="text-3xl font-extrabold font-mono text-stone-900">35.0 kWp</div>
          <p className="text-xs text-stone-600">
            Monocrystalline commercial rooftop installation with 85% net system inverter efficiency.
          </p>
          <div className="pt-2 border-t border-stone-100 flex justify-between text-xs text-stone-500 font-mono">
            <span>Tilt: 15° South</span>
            <span>Efficiency: 85%</span>
          </div>
        </div>

        <div className="p-5 bg-white border border-stone-200/80 rounded-2xl shadow-xs space-y-2">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
            Transformer Budget Expansion
          </span>
          <div className="text-3xl font-extrabold font-mono text-emerald-800">
            +{siteState.solarGenerationKw.toFixed(1)} kW
          </div>
          <p className="text-xs text-stone-600">
            100% of solar generation directly supplements the 72 kW transformer cap, permitting extra simultaneous EV charging.
          </p>
          <div className="pt-2 border-t border-stone-100 flex justify-between text-xs text-stone-500 font-mono">
            <span>Net Load Offset</span>
            <span className="text-emerald-700 font-bold">100% Utilized</span>
          </div>
        </div>

        <div className="p-5 bg-white border border-stone-200/80 rounded-2xl shadow-xs space-y-2">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
            Weather & Atmospheric Sensor
          </span>
          <div className="flex items-center gap-3">
            <Sun className="w-8 h-8 text-amber-500" />
            <div>
              <span className="text-xl font-bold font-mono text-stone-900">Clear Sky</span>
              <span className="text-xs text-stone-500 block">Open-Meteo API Sync</span>
            </div>
          </div>
          <div className="pt-2 border-t border-stone-100 flex justify-between text-xs text-stone-500 font-mono">
            <span>Temp: 29.5°C</span>
            <span>Cloud Cover: 12%</span>
          </div>
        </div>
      </div>

      {/* Hourly Forecast Chart */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              12-Hour Solar Generation & EV Capacity Forecast
            </h3>
            <p className="text-xs text-stone-500">
              Expected output curve guiding LLF departure scheduling throughout the afternoon peak
            </p>
          </div>
          <span className="text-xs font-mono text-sky-800 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200 font-semibold">
            Peak Window: 11:30 - 14:30
          </span>
        </div>

        {/* Custom Bar Visualizer */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 pt-4">
          {forecast.map((pt, idx) => {
            const heightPercent = Math.min(100, (pt.powerKw / maxKw) * 100);
            return (
              <div key={idx} className="flex flex-col items-center space-y-2">
                <span className="text-xs font-mono font-bold text-stone-800">
                  {pt.powerKw.toFixed(1)}k
                </span>
                <div className="w-full bg-[#FAF8F5] h-32 rounded-xl p-1 border border-stone-200/70 flex items-end justify-center relative group">
                  <div
                    style={{ height: `${Math.max(8, heightPercent)}%` }}
                    className={`w-full rounded-lg transition-all duration-500 ${
                      pt.isPeak
                        ? "bg-sky-600 shadow-xs"
                        : "bg-stone-300"
                    }`}
                  />
                </div>
                <span className="text-[11px] font-mono text-stone-500">{pt.time}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Solar Advice Card */}
      <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-5 shadow-xs flex items-start gap-4">
        <div className="p-2.5 rounded-xl bg-emerald-100 border border-emerald-200 text-emerald-800 shrink-0">
          <Sparkles className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-emerald-950 uppercase tracking-wide">
            AI Microgrid Dispatch Recommendation
          </h4>
          <p className="text-xs text-emerald-900 leading-relaxed font-normal">
            With solar generation peaking near 24–26 kW over the next 3 hours, the system is actively shifting flexible vehicles (high laxity) to take advantage of free on-site green power. Drivers departing after 16:00 will receive their main energy bulk during this peak window with zero carbon footprint.
          </p>
        </div>
      </div>
    </div>
  );
};
