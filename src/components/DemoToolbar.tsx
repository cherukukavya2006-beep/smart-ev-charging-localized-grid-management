import React, { useState } from "react";
import { Sliders, Sun, Building, ShieldAlert, Zap, RotateCcw, ChevronUp, ChevronDown, Check } from "lucide-react";
import { SitePowerState } from "../types";

interface DemoToolbarProps {
  siteState: SitePowerState;
  onUpdateBuildingLoad: (val: number) => void;
  onUpdateSolar: (val: number | null) => void;
  onUpdateEmergencyCap: (val: number | null) => void;
  onToggleMode: (mode: "SMART" | "NAIVE") => void;
  onResetDemo: () => void;
  onSimulateStale: (bayId: string) => void;
}

export const DemoToolbar: React.FC<DemoToolbarProps> = ({
  siteState,
  onUpdateBuildingLoad,
  onUpdateSolar,
  onUpdateEmergencyCap,
  onToggleMode,
  onResetDemo,
  onSimulateStale,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [bLoad, setBLoad] = useState(siteState.buildingLoadKw);
  const [solar, setSolar] = useState(siteState.solarGenerationKw);
  const [emCap, setEmCap] = useState(siteState.emergencyCapKw || 72);

  return (
    <aside
      aria-label="Hackathon Simulation Control Room"
      className="fixed bottom-4 right-4 z-40 max-w-sm w-[calc(100vw-2rem)] sm:w-96 shadow-2xl transition-all duration-300"
    >
      {/* Minimized bar */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="bg-white/95 border border-stone-300 hover:border-emerald-600 p-3 rounded-2xl flex items-center justify-between cursor-pointer backdrop-blur-md shadow-lg"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-stone-900 tracking-wide">Simulation Control</span>
              <span className="text-[10px] font-mono bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded border border-emerald-200">
                {siteState.allocationMode}
              </span>
            </div>
            <span className="text-[11px] text-stone-500 font-mono">
              Load: {siteState.buildingLoadKw} kW | Solar: {siteState.solarGenerationKw} kW
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 text-stone-500">
          <span className="text-xs font-semibold mr-1">{isOpen ? "Hide" : "Tune"}</span>
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </div>
      </div>

      {/* Expanded panel */}
      {isOpen && (
        <div className="mt-2 bg-white/98 border border-stone-200 rounded-2xl p-4 backdrop-blur-xl shadow-2xl space-y-4 animate-in slide-in-from-bottom-3 duration-200">
          <div className="flex items-center justify-between border-b border-stone-200 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-700">Live Grid Stress Controls</span>
            <button
              onClick={onResetDemo}
              className="text-[11px] text-stone-500 hover:text-stone-800 flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset State</span>
            </button>
          </div>

          {/* Building Load Slider */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-stone-700 font-semibold flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-amber-600" /> Building Load:
              </span>
              <span className="font-mono font-bold text-amber-700">{bLoad} kW</span>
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
              <span>48 kW (Normal)</span>
              <span>70 kW (Critical)</span>
            </div>
          </div>

          {/* Solar Generation Slider */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-stone-700 font-semibold flex items-center gap-1">
                <Sun className="w-3.5 h-3.5 text-sky-600" /> Solar PV Output:
              </span>
              <span className="font-mono font-bold text-sky-700">{solar} kW</span>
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
              <span>0 kW (Night/Cloud)</span>
              <span>15 kW</span>
              <span>35 kW (Peak Sun)</span>
            </div>
          </div>

          {/* Emergency Cap Toggle */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-stone-700 font-semibold flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-600" /> Emergency Limit:
              </span>
              <span className="font-mono font-bold text-rose-700">
                {siteState.emergencyCapKw ? `${siteState.emergencyCapKw} kW` : "Inactive (72 kW)"}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-1.5">
              <button
                onClick={() => onUpdateEmergencyCap(null)}
                className={`text-[11px] py-1.5 rounded-lg border font-medium ${
                  !siteState.emergencyCapKw
                    ? "bg-stone-800 text-white border-stone-800"
                    : "bg-stone-100 text-stone-600 border-stone-200 hover:text-stone-900"
                }`}
              >
                Full 72 kW
              </button>
              <button
                onClick={() => onUpdateEmergencyCap(60)}
                className={`text-[11px] py-1.5 rounded-lg border font-medium ${
                  siteState.emergencyCapKw === 60
                    ? "bg-rose-50 text-rose-800 border-rose-300 font-bold"
                    : "bg-stone-100 text-stone-600 border-stone-200 hover:text-stone-900"
                }`}
              >
                Cap 60 kW
              </button>
              <button
                onClick={() => onUpdateEmergencyCap(45)}
                className={`text-[11px] py-1.5 rounded-lg border font-medium ${
                  siteState.emergencyCapKw === 45
                    ? "bg-rose-50 text-rose-800 border-rose-300 font-bold"
                    : "bg-stone-100 text-stone-600 border-stone-200 hover:text-stone-900"
                }`}
              >
                Cap 45 kW
              </button>
            </div>
          </div>

          {/* Smart LLF vs Naive Toggle */}
          <div>
            <span className="text-xs font-semibold text-stone-700 block mb-1.5">Allocation Algorithm</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onToggleMode("SMART")}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  siteState.allocationMode === "SMART"
                    ? "bg-emerald-700 text-white border-emerald-700 shadow-xs"
                    : "bg-stone-100 text-stone-600 border-stone-200 hover:text-stone-900"
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Smart LLF Mode</span>
              </button>
              <button
                onClick={() => onToggleMode("NAIVE")}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  siteState.allocationMode === "NAIVE"
                    ? "bg-amber-600 text-white border-amber-600 shadow-xs"
                    : "bg-stone-100 text-stone-600 border-stone-200 hover:text-stone-900"
                }`}
              >
                <span>Naive Equal Share</span>
              </button>
            </div>
          </div>

          {/* Simulate Stale Charger */}
          <div className="border-t border-stone-200 pt-2 flex items-center justify-between">
            <span className="text-xs text-stone-500">Test Section 32 Stale Safety:</span>
            <button
              onClick={() => onSimulateStale("BAY-01")}
              className="text-[11px] font-mono py-1 px-2.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300"
            >
              Toggle Bay 01 Stale
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
