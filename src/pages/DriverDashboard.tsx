import React, { useState } from "react";
import {
  Zap,
  Clock,
  Battery,
  AlertTriangle,
  Info,
  PhoneCall,
  Bot,
  Sliders,
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { User, ChargingSession, SitePowerState, ChargerBay } from "../types";
import { BatteryGauge } from "../components/BatteryGauge";

interface DriverDashboardProps {
  currentUser: User | null;
  siteState: SitePowerState;
  sessions: ChargingSession[];
  chargers: ChargerBay[];
  onUpdateSoc: (targetSoc: number, departureTime: string) => void;
  onOpenAiCall: () => void;
  onNavigate: (tab: string) => void;
}

export const DriverDashboard: React.FC<DriverDashboardProps> = ({
  currentUser,
  siteState,
  sessions,
  chargers,
  onUpdateSoc,
  onOpenAiCall,
  onNavigate,
}) => {
  // Find current session for logged in user or default to first session
  const defaultSession = sessions[0] || {
    id: "SESS-001",
    bayId: "BAY-01",
    vehicleNumber: currentUser?.vehicleNumber || "TS09AB1234",
    driverName: currentUser?.fullName || "Anand Verma",
    vehicleModel: currentUser?.vehicleModel || "Tata Nexon EV Max",
    batteryKwh: 40.5,
    currentSoc: 22.0,
    targetSoc: 85.0,
    departureTime: "15:00",
    maxRateKw: 7.4,
    energyNeededKwh: 25.5,
    timeNeededHours: 3.8,
    hoursToDeparture: 2.2,
    laxityHours: -1.6,
    allocatedKw: 7.4,
    prevAllocatedKw: 7.4,
    starvationCredits: 0,
    status: "Critical",
    throttleReason: "Urgent vehicle prioritized for maximum power.",
    startTime: new Date().toISOString(),
  };

  const currentSession =
    sessions.find((s) => s.vehicleNumber === currentUser?.vehicleNumber) || defaultSession;

  const currentCharger = chargers.find((c) => c.id === currentSession.bayId);

  const [targetSoc, setTargetSoc] = useState(currentSession.targetSoc);
  const [departureTime, setDepartureTime] = useState(currentSession.departureTime);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = () => {
    onUpdateSoc(targetSoc, departureTime);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  // Calculate remaining energy and completion time
  const remainingKwh = Math.max(
    0,
    ((targetSoc - currentSession.currentSoc) / 100) * currentSession.batteryKwh
  );
  const estHoursLeft =
    currentSession.allocatedKw > 0
      ? (remainingKwh / currentSession.allocatedKw).toFixed(1)
      : "Paused (Queued)";

  return (
    <div className="space-y-8 pb-16">
      {/* Welcome Banner */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-bold text-emerald-800 uppercase tracking-wider">
              Connected to {currentSession.bayId}
            </span>
            <span className="text-xs font-mono text-stone-300">•</span>
            <span className="text-xs font-mono text-stone-600 font-medium">
              {currentCharger?.name || "Fast AC Charger"}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
            Welcome, {currentUser?.fullName || currentSession.driverName}
          </h1>
          <p className="text-xs text-stone-600 mt-1">
            Vehicle: <strong className="text-stone-900">{currentSession.vehicleModel}</strong> (
            <span className="font-mono text-emerald-800 font-semibold">{currentSession.vehicleNumber}</span>)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenAiCall}
            className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Talk to AI Manager</span>
          </button>
          <button
            onClick={() => onNavigate("ai")}
            className="px-4 py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-stone-100 text-stone-800 font-semibold text-xs flex items-center gap-2 border border-stone-300 transition-colors cursor-pointer shadow-2xs"
          >
            <Bot className="w-4 h-4 text-emerald-700" />
            <span>AI Chat Assistant</span>
          </button>
        </div>
      </div>

      {/* Charging Status & Reassuring Plain-English Reason Banner */}
      <div
        className={`p-4 rounded-xl border flex items-start gap-3.5 shadow-2xs ${
          currentSession.status === "Critical"
            ? "bg-rose-50 border-rose-200 text-rose-900"
            : currentSession.status === "Smart Charging"
            ? "bg-emerald-50 border-emerald-200 text-emerald-950"
            : currentSession.status === "Throttled"
            ? "bg-amber-50 border-amber-200 text-amber-950"
            : "bg-[#FAF8F5] border-stone-200 text-stone-800"
        }`}
      >
        <div className="p-2 rounded-lg bg-white border border-stone-200 shrink-0 shadow-2xs">
          {currentSession.status === "Critical" ? (
            <Zap className="w-5 h-5 text-rose-600 fill-rose-600 animate-pulse" />
          ) : currentSession.status === "Throttled" ? (
            <AlertTriangle className="w-5 h-5 text-amber-600" />
          ) : (
            <Sparkles className="w-5 h-5 text-emerald-700" />
          )}
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wide">
              {currentSession.status}: {currentSession.allocatedKw.toFixed(1)} kW Active
            </h4>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white border border-stone-300 text-stone-700 font-semibold">
              Laxity: {currentSession.laxityHours.toFixed(1)}h
            </span>
          </div>
          <p className="text-xs leading-relaxed text-stone-700">
            {currentSession.throttleReason ||
              "Your vehicle is charging dynamically within transformer safety limits."}
          </p>
          <p className="text-[11px] text-stone-500">
            Building load is currently {siteState.buildingLoadKw} kW. Power automatically scales up as
            solar increases or other vehicles finish.
          </p>
        </div>
      </div>

      {/* Main Grid: Battery Gauge + Controls & Session Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Battery Gauge */}
        <div className="lg:col-span-1">
          <BatteryGauge
            currentSoc={currentSession.currentSoc}
            targetSoc={currentSession.targetSoc}
            isCharging={currentSession.allocatedKw > 0}
            powerKw={currentSession.allocatedKw}
          />
        </div>

        {/* Middle: Live Charging Metrics */}
        <div className="lg:col-span-1 bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1">
              Live Charging Power
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold font-mono text-emerald-800">
                {currentSession.allocatedKw.toFixed(1)}
              </span>
              <span className="text-base text-stone-600 font-medium">kW</span>
              <span className="text-xs text-stone-500 font-mono">
                / max {currentSession.maxRateKw} kW
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 py-3 border-y border-stone-100">
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200/70">
              <span className="text-[11px] text-stone-500 block">Voltage</span>
              <span className="text-base font-bold font-mono text-stone-800">
                {currentCharger?.voltage || 230} V
              </span>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200/70">
              <span className="text-[11px] text-stone-500 block">Current</span>
              <span className="text-base font-bold font-mono text-stone-800">
                {currentCharger?.currentAmps || 0} A
              </span>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200/70">
              <span className="text-[11px] text-stone-500 block">Energy Needed</span>
              <span className="text-base font-bold font-mono text-sky-700">
                {remainingKwh.toFixed(1)} kWh
              </span>
            </div>
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200/70">
              <span className="text-[11px] text-stone-500 block">Est. Time Remaining</span>
              <span className="text-base font-bold font-mono text-emerald-800">
                {typeof estHoursLeft === "string" && !estHoursLeft.includes("Paused")
                  ? `${estHoursLeft} hrs`
                  : estHoursLeft}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-stone-600">
            <span>Scheduled Departure:</span>
            <span className="font-mono font-bold text-stone-900">{currentSession.departureTime}</span>
          </div>
        </div>

        {/* Right: Driver Controls (Target SOC & Departure Time) */}
        <div className="lg:col-span-1 bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Target Battery SOC
                </label>
                <span className="text-sm font-bold font-mono text-emerald-800">{targetSoc}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="100"
                step="5"
                value={targetSoc}
                onChange={(e) => setTargetSoc(Number(e.target.value))}
                className="w-full accent-emerald-700 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-stone-500 font-mono">
                <span>50% (Commute)</span>
                <span>80% (Recommended)</span>
                <span>100% (Full)</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1">
                Departure Time
              </label>
              <input
                type="time"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 font-mono focus:outline-none focus:border-emerald-600"
              />
              <span className="text-[11px] text-stone-500 mt-1 block">
                Algorithm prioritizes power if departure time is closer.
              </span>
            </div>
          </div>

          <div>
            {savedSuccess && (
              <div className="mb-2 p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Session updated & re-optimized!</span>
              </div>
            )}
            <button
              onClick={handleSave}
              className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs uppercase tracking-wider shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Update Charging Preferences</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
