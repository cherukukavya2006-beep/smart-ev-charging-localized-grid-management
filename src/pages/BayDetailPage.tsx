import React, { useState } from "react";
import { Radio, Zap, ArrowLeft, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";
import { ChargerBay, ChargingSession } from "../types";

interface BayDetailPageProps {
  bayId: string;
  charger?: ChargerBay;
  session?: ChargingSession;
  onBack: () => void;
  onStartCharging: (bayId: string, vehicleNumber: string, currentSoc: number, targetSoc: number, departureTime: string) => void;
  onStopCharging: (bayId: string, vehicleNumber: string) => void;
}

export const BayDetailPage: React.FC<BayDetailPageProps> = ({
  bayId,
  charger,
  session,
  onBack,
  onStartCharging,
  onStopCharging,
}) => {
  const [vehicleNumber, setVehicleNumber] = useState(session?.vehicleNumber || "TS09AB1234");
  const [currentSoc, setCurrentSoc] = useState(session?.currentSoc || 25);
  const [targetSoc, setTargetSoc] = useState(session?.targetSoc || 80);
  const [departureTime, setDepartureTime] = useState(session?.departureTime || "17:00");

  const isCharging = !!session && session.status !== "Completed";

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Bays</span>
      </button>

      <div className="bg-white border border-stone-200/80 rounded-3xl p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-stone-100 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Radio className="w-4 h-4 text-emerald-700" />
              <span className="text-xs font-mono font-bold text-emerald-800 uppercase tracking-wider">
                Bay Station Console
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-stone-900">{bayId} - {charger?.name || "AC Station"}</h1>
            <p className="text-xs text-stone-500">{charger?.location || "Terminal P1"}</p>
          </div>

          <span
            className={`text-xs font-bold font-mono px-3 py-1 rounded-full border ${
              isCharging
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-stone-100 text-stone-700 border-stone-300"
            }`}
          >
            {isCharging ? "Occupied (Charging)" : "Bay Available"}
          </span>
        </div>

        {/* Live Charger Readings */}
        <div className="grid grid-cols-3 gap-3 p-4 bg-[#FAF8F5] rounded-2xl border border-stone-200/80">
          <div className="text-center">
            <span className="text-[11px] text-stone-500 block">Current Output</span>
            <span className="text-xl font-bold font-mono text-emerald-800">
              {charger?.currentKw.toFixed(1) || 0} kW
            </span>
          </div>
          <div className="text-center border-x border-stone-200">
            <span className="text-[11px] text-stone-500 block">Voltage</span>
            <span className="text-xl font-bold font-mono text-stone-800">
              {charger?.voltage || 230} V
            </span>
          </div>
          <div className="text-center">
            <span className="text-[11px] text-stone-500 block">Amperage</span>
            <span className="text-xl font-bold font-mono text-stone-800">
              {charger?.currentAmps || 0} A
            </span>
          </div>
        </div>

        {isCharging ? (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/80 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">Connected Vehicle:</span>
                <span className="font-mono font-bold text-stone-900">{session?.vehicleNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Current Battery:</span>
                <span className="font-mono font-bold text-emerald-800">{Math.round(session?.currentSoc || 0)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Target Battery:</span>
                <span className="font-mono text-stone-800">{session?.targetSoc}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Laxity Score:</span>
                <span className="font-mono font-bold text-amber-800">{session?.laxityHours.toFixed(1)}h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Session Status:</span>
                <span className="font-mono font-bold text-emerald-800">{session?.status}</span>
              </div>
            </div>

            <button
              onClick={() => onStopCharging(bayId, session?.vehicleNumber || "")}
              className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider shadow-xs transition-all cursor-pointer"
            >
              Stop Session & Release Bay
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onStartCharging(bayId, vehicleNumber, currentSoc, targetSoc, departureTime);
            }}
            className="space-y-4"
          >
            <div>
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1">
                Vehicle Plate Number
              </label>
              <input
                type="text"
                required
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                placeholder="e.g. TS09AB1234"
                className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-4 py-3 text-sm text-stone-900 font-mono uppercase focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1">
                  Current %
                </label>
                <input
                  type="number"
                  min="5"
                  max="95"
                  value={currentSoc}
                  onChange={(e) => setCurrentSoc(Number(e.target.value))}
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1">
                  Target %
                </label>
                <input
                  type="number"
                  min="50"
                  max="100"
                  value={targetSoc}
                  onChange={(e) => setTargetSoc(Number(e.target.value))}
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1">
                  Departure
                </label>
                <input
                  type="time"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs uppercase tracking-wider shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>Plug In & Start Charging</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
