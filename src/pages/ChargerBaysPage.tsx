import React from "react";
import { Radio, Zap, AlertTriangle, CheckCircle2, ShieldCheck, Power, RefreshCw, QrCode } from "lucide-react";
import { ChargerBay, ChargingSession } from "../types";
import { QRCodeCard } from "../components/QRCodeCard";

interface ChargerBaysPageProps {
  chargers: ChargerBay[];
  sessions: ChargingSession[];
  onSelectBay: (bayId: string) => void;
  onSimulateStale: (bayId: string) => void;
}

export const ChargerBaysPage: React.FC<ChargerBaysPageProps> = ({
  chargers,
  sessions,
  onSelectBay,
  onSimulateStale,
}) => {
  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Radio className="w-4 h-4 text-emerald-700" />
            <span className="text-xs font-mono font-bold text-emerald-800 uppercase tracking-wider">
              OCPP 1.6J Central System
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
            Charger Fleet & Bay Infrastructure
          </h1>
          <p className="text-xs text-stone-600 mt-1">
            6 Connected Level-2 AC Bays receiving dynamic{" "}
            <code className="text-emerald-800 font-mono bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
              SetChargingProfile
            </code>{" "}
            current limit commands.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[11px] text-stone-500 block font-medium">Active Connected Chargers</span>
            <span className="text-lg font-bold font-mono text-emerald-800">
              {chargers.filter((c) => c.status === "Charging").length} / {chargers.length} Bays Active
            </span>
          </div>
        </div>
      </div>

      {/* Grid of 6 Bays */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {chargers.map((ch) => {
          const session = sessions.find((s) => s.bayId === ch.id);
          const isStale = ch.isStale;

          return (
            <div
              key={ch.id}
              className={`bg-white border rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4 transition-all ${
                isStale
                  ? "border-rose-300 bg-rose-50/20"
                  : ch.status === "Charging"
                  ? "border-emerald-300 ring-1 ring-emerald-200/50"
                  : "border-stone-200/80"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold font-mono text-stone-900">{ch.id}</span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        isStale
                          ? "bg-rose-50 text-rose-800 border-rose-200 animate-pulse"
                          : ch.status === "Charging"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : "bg-stone-100 text-stone-600 border-stone-200"
                      }`}
                    >
                      {isStale ? "Stale Telemetry" : ch.status}
                    </span>
                  </div>

                  <span className="text-xs font-mono text-stone-500">{ch.maxKw} kW AC</span>
                </div>

                <p className="text-xs text-stone-500 mb-3">{ch.name} • {ch.location}</p>

                {/* Power Output Display */}
                <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200/70 mb-3">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="text-[11px] text-stone-600">Current Output:</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-extrabold font-mono text-emerald-800">
                        {ch.currentKw.toFixed(1)}
                      </span>
                      <span className="text-xs text-stone-500 font-mono">kW</span>
                    </div>
                  </div>
                  <div className="flex justify-between text-[11px] font-mono text-stone-500 pt-1 border-t border-stone-200">
                    <span>Voltage: {ch.voltage} V</span>
                    <span>Current: {ch.currentAmps} A</span>
                  </div>
                </div>

                {/* Plugged Vehicle Details */}
                {session ? (
                  <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200/70 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-stone-500">Vehicle:</span>
                      <span className="font-mono font-bold text-stone-900">{session.vehicleNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500">SOC:</span>
                      <span className="font-mono font-bold text-sky-700">
                        {Math.round(session.currentSoc)}% → {session.targetSoc}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500">Departure:</span>
                      <span className="font-mono text-stone-700">{session.departureTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500">Laxity:</span>
                      <span className="font-mono font-bold text-amber-800">
                        {session.laxityHours.toFixed(1)}h
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-stone-300 text-center text-xs text-stone-400 bg-stone-50/50">
                    Bay Available for EV Connection
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-stone-100">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onSelectBay(ch.id)}
                    className="py-2 px-3 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-semibold text-center transition-colors"
                  >
                    Open Bay Console
                  </button>
                  <button
                    onClick={() => onSimulateStale(ch.id)}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                      isStale
                        ? "bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-300"
                        : "bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-300"
                    }`}
                  >
                    {isStale ? "Restore Telemetry" : "Simulate Stale"}
                  </button>
                </div>
                {isStale && (
                  <p className="text-[10px] text-rose-700 italic text-center font-medium">
                    Section 32 Safe Mode: Power locked at {ch.currentKw.toFixed(1)} kW to prevent grid surge.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
