import React, { useState } from "react";
import {
  Activity,
  Zap,
  Building,
  Sun,
  ShieldAlert,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Clock,
  Radio,
  FileText,
  Filter,
} from "lucide-react";
import { SitePowerState, ChargerBay, ChargingSession, EventLog, PowerHistoryPoint } from "../types";
import { PowerGauge } from "../components/PowerGauge";
import { PowerChart } from "../components/PowerChart";

interface OperatorDashboardProps {
  siteState: SitePowerState;
  chargers: ChargerBay[];
  sessions: ChargingSession[];
  events: EventLog[];
  powerHistory: PowerHistoryPoint[];
  onUpdateBuildingLoad: (val: number) => void;
  onUpdateSolar: (val: number | null) => void;
  onUpdateEmergencyCap: (val: number | null) => void;
  onToggleMode: (mode: "SMART" | "NAIVE") => void;
  onResetDemo: () => void;
  onSimulateStale: (bayId: string) => void;
  onStopSession: (bayId: string, vehicleNumber: string) => void;
}

export const OperatorDashboard: React.FC<OperatorDashboardProps> = ({
  siteState,
  chargers,
  sessions,
  events,
  powerHistory,
  onUpdateBuildingLoad,
  onUpdateSolar,
  onUpdateEmergencyCap,
  onToggleMode,
  onResetDemo,
  onSimulateStale,
  onStopSession,
}) => {
  const [bLoad, setBLoad] = useState(siteState.buildingLoadKw);
  const [solar, setSolar] = useState(siteState.solarGenerationKw);

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header Bar */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
            <span className="text-xs font-mono font-bold text-emerald-800 uppercase tracking-wider">
              Control Room Live Dispatch
            </span>
            <span className="text-xs font-mono text-stone-400">•</span>
            <span className="text-xs font-mono text-stone-500">Hub ID: TX-100kVA-NORTH</span>
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
            Site Energy Orchestrator Console
          </h1>
          <p className="text-xs text-stone-600 mt-1">
            Active Mode:{" "}
            <strong className="text-stone-900 font-mono">{siteState.allocationMode} (Least Laxity First)</strong> |
            Hard Cap: <strong className="text-stone-900 font-mono">{siteState.hardOperatingCapKw} kW</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onToggleMode(siteState.allocationMode === "SMART" ? "NAIVE" : "SMART")}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              siteState.allocationMode === "SMART"
                ? "bg-emerald-700 text-white border-emerald-700 shadow-xs"
                : "bg-amber-600 text-white border-amber-600 shadow-xs"
            }`}
          >
            Switch to {siteState.allocationMode === "SMART" ? "Naive Mode" : "Smart LLF Mode"}
          </button>
          <button
            onClick={onResetDemo}
            className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>

      {/* 4 Live Power Gauges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <PowerGauge
          label="Total Site Demand"
          value={siteState.totalSiteLoadKw}
          max={siteState.hardOperatingCapKw}
          color={siteState.totalSiteLoadKw > 65 ? "rose" : "slate"}
          subtext={`Cap: ${siteState.hardOperatingCapKw} kW`}
        />
        <PowerGauge
          label="Building Load"
          value={siteState.buildingLoadKw}
          max={80}
          color="amber"
          subtext="HVAC, Lights & Elevators"
        />
        <PowerGauge
          label="Solar Generation"
          value={siteState.solarGenerationKw}
          max={35}
          color="cyan"
          subtext="35 kW Rooftop PV Array"
        />
        <PowerGauge
          label="Safety Headroom"
          value={siteState.headroomKw}
          max={72}
          color="emerald"
          subtext="Remaining Before Trip"
        />
      </div>

      {/* Main Dynamic SVG Power Demand Chart */}
      <PowerChart history={powerHistory} transformerLimit={siteState.hardOperatingCapKw} />

      {/* Operator Override Controls Panel */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              Real-Time Grid Disturbance Controls
            </h3>
            <p className="text-xs text-stone-500">
              Simulate peak building load spikes or solar cloud-cover to observe automated LLF throttling
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 font-semibold">
            Available EV Budget: {siteState.availableBudgetKw.toFixed(1)} kW
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Building Load Slider */}
          <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/70 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-stone-700 font-semibold flex items-center gap-1.5">
                <Building className="w-4 h-4 text-amber-600" /> Building Load
              </span>
              <span className="font-mono font-bold text-amber-700 text-sm">{bLoad} kW</span>
            </div>
            <input
              type="range"
              min="20"
              max="70"
              step="1"
              value={bLoad}
              onChange={(e) => {
                const v = Number(e.target.value);
                setBLoad(v);
                onUpdateBuildingLoad(v);
              }}
              className="w-full accent-amber-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-500 font-mono">
              <span>20 kW (Low)</span>
              <span>48 kW (Nominal)</span>
              <span>70 kW (Severe)</span>
            </div>
          </div>

          {/* Solar Generation Slider */}
          <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/70 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-stone-700 font-semibold flex items-center gap-1.5">
                <Sun className="w-4 h-4 text-sky-600" /> Solar PV Output
              </span>
              <span className="font-mono font-bold text-sky-700 text-sm">{solar} kW</span>
            </div>
            <input
              type="range"
              min="0"
              max="35"
              step="0.5"
              value={solar}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSolar(v);
                onUpdateSolar(v);
              }}
              className="w-full accent-sky-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-500 font-mono">
              <span>0 kW (Overcast)</span>
              <span>15 kW</span>
              <span>35 kW (Peak Sun)</span>
            </div>
          </div>

          {/* Emergency Transformer Cap */}
          <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/70 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-stone-700 font-semibold flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-600" /> Emergency Power Cap
              </span>
              <span className="font-mono font-bold text-rose-700 text-sm">
                {siteState.emergencyCapKw ? `${siteState.emergencyCapKw} kW` : "72 kW (Full)"}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                onClick={() => onUpdateEmergencyCap(null)}
                className={`text-xs py-2 rounded-lg border font-semibold ${
                  !siteState.emergencyCapKw
                    ? "bg-stone-800 text-white border-stone-800"
                    : "bg-stone-100 text-stone-600 border-stone-200 hover:text-stone-900"
                }`}
              >
                72 kW
              </button>
              <button
                onClick={() => onUpdateEmergencyCap(60)}
                className={`text-xs py-2 rounded-lg border font-semibold ${
                  siteState.emergencyCapKw === 60
                    ? "bg-rose-50 text-rose-800 border-rose-300 font-bold"
                    : "bg-stone-100 text-stone-600 border-stone-200 hover:text-stone-900"
                }`}
              >
                60 kW
              </button>
              <button
                onClick={() => onUpdateEmergencyCap(45)}
                className={`text-xs py-2 rounded-lg border font-semibold ${
                  siteState.emergencyCapKw === 45
                    ? "bg-rose-50 text-rose-800 border-rose-300 font-bold"
                    : "bg-stone-100 text-stone-600 border-stone-200 hover:text-stone-900"
                }`}
              >
                45 kW
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Vehicles & Power Allocation Table */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              Connected Vehicles & Dynamic Allocations
            </h3>
            <p className="text-xs text-stone-500">
              Sorted by Urgency / Laxity. Lower laxity vehicles receive prioritized capacity.
            </p>
          </div>
          <span className="text-xs font-mono text-stone-500">
            {sessions.length} Active Sessions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-stone-600 font-semibold uppercase tracking-wider">
                <th className="py-3 px-3">Vehicle / Bay</th>
                <th className="py-3 px-3">Battery (SOC)</th>
                <th className="py-3 px-3">Departure</th>
                <th className="py-3 px-3">Laxity Hours</th>
                <th className="py-3 px-3">Allocated Power</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Reason</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {sessions.map((s) => {
                const isCrit = s.laxityHours < 0;
                return (
                  <tr key={s.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-stone-900">{s.vehicleNumber}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold">
                          {s.bayId}
                        </span>
                      </div>
                      <span className="text-[11px] text-stone-500 block">{s.vehicleModel}</span>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-stone-200 rounded-full h-2 overflow-hidden">
                          <div
                            style={{ width: `${s.currentSoc}%` }}
                            className={`h-full ${
                              s.currentSoc >= s.targetSoc
                                ? "bg-emerald-600"
                                : s.currentSoc < 25
                                ? "bg-rose-600"
                                : "bg-sky-600"
                            }`}
                          />
                        </div>
                        <span className="font-mono font-bold text-stone-800">
                          {Math.round(s.currentSoc)}%
                        </span>
                        <span className="text-[10px] text-stone-500 font-mono">→ {s.targetSoc}%</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 font-mono text-stone-700">{s.departureTime}</td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`font-mono font-bold px-2 py-0.5 rounded border ${
                          isCrit
                            ? "bg-rose-50 text-rose-800 border-rose-200"
                            : s.laxityHours < 1.0
                            ? "bg-amber-50 text-amber-900 border-amber-200"
                            : "bg-stone-100 text-stone-700 border-stone-200"
                        }`}
                      >
                        {s.laxityHours.toFixed(1)}h
                      </span>
                    </td>

                    <td className="py-3.5 px-3 font-mono font-extrabold text-emerald-800 text-sm">
                      {s.allocatedKw.toFixed(1)} kW
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                          s.status === "Critical"
                            ? "bg-rose-50 text-rose-800 border-rose-200"
                            : s.status === "Smart Charging"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : s.status === "Throttled"
                            ? "bg-amber-50 text-amber-900 border-amber-200"
                            : "bg-stone-100 text-stone-700 border-stone-200"
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-[11px] text-stone-500 max-w-xs truncate">
                      {s.throttleReason || "Normal"}
                    </td>

                    <td className="py-3.5 px-3 text-right">
                      <button
                        onClick={() => onStopSession(s.bayId, s.vehicleNumber)}
                        className="text-[11px] text-rose-700 hover:text-rose-800 font-semibold hover:underline"
                      >
                        Disconnect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Event Audit Log */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-700" />
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              Live System Audit Log (Recent Events)
            </h3>
          </div>
          <span className="text-xs font-mono text-stone-500">Section 40 Audit Trail</span>
        </div>

        <div className="divide-y divide-stone-100 max-h-64 overflow-y-auto pr-2">
          {events.map((ev) => (
            <div key={ev.id} className="py-2.5 flex items-start gap-3">
              <span className="text-[11px] font-mono text-stone-500 shrink-0 mt-0.5">
                {ev.timeStr}
              </span>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-stone-800">{ev.title}</span>
                  {ev.bayId && (
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                      {ev.bayId}
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-600 leading-snug">{ev.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
