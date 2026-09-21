import React from "react";
import {
  Zap,
  Activity,
  Sun,
  Shield,
  Bot,
  Clock,
  BatteryCharging,
  ArrowRight,
  Radio,
  BarChart3,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Gauge,
  Cpu,
} from "lucide-react";
import { SitePowerState, ChargerBay, ChargingSession } from "../types";
import { PowerGauge } from "../components/PowerGauge";
import { QRCodeCard } from "../components/QRCodeCard";

interface LandingPageProps {
  siteState: SitePowerState;
  chargers: ChargerBay[];
  sessions: ChargingSession[];
  onNavigate: (tab: string) => void;
  onSelectBay: (bayId: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  siteState,
  chargers,
  sessions,
  onNavigate,
  onSelectBay,
}) => {
  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-6 pb-8 border-b border-stone-200">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Commercial Transformer Microgrid Management</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-stone-900 tracking-tight leading-tight">
              Intelligent EV Charging on <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-800 via-teal-700 to-sky-800">
                Constrained Transformers
              </span>
            </h1>

            <p className="text-base text-stone-600 leading-relaxed">
              Dynamically arbitrates limited electricity among multiple EV bays using{" "}
              <strong className="text-stone-900">Least Laxity First (LLF)</strong>, real-time building demand,
              and live Open-Meteo solar generation. Never trips the 100 kVA transformer, never burns inverters.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate("dashboard")}
                className="px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm flex items-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <span>Launch Driver App</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate("operator")}
                className="px-5 py-3 rounded-xl bg-white hover:bg-stone-50 border border-stone-300 text-stone-800 font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer shadow-2xs"
              >
                <Activity className="w-4 h-4 text-emerald-700" />
                <span>Operator Control Room</span>
              </button>
              <button
                onClick={() => onNavigate("tests")}
                className="px-4 py-3 rounded-xl bg-[#FAF8F5] hover:bg-stone-100 border border-stone-200 text-stone-700 text-sm font-medium transition-colors cursor-pointer"
              >
                Run 10 Safety Tests
              </button>
            </div>

            {/* Quick system facts pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-stone-200">
              <div>
                <span className="text-[11px] text-stone-500 block font-medium">Transformer Cap</span>
                <span className="text-base font-bold font-mono text-stone-900">100 kVA / 72 kW</span>
              </div>
              <div>
                <span className="text-[11px] text-stone-500 block font-medium">Safe Margin</span>
                <span className="text-base font-bold font-mono text-emerald-800">10% Buffer</span>
              </div>
              <div>
                <span className="text-[11px] text-stone-500 block font-medium">Algorithm</span>
                <span className="text-base font-bold font-mono text-sky-800">Least Laxity (LLF)</span>
              </div>
              <div>
                <span className="text-[11px] text-stone-500 block font-medium">Protocol</span>
                <span className="text-base font-bold font-mono text-amber-800">OCPP 1.6J Smart</span>
              </div>
            </div>
          </div>

          {/* Real-time System Gauges Snapshot */}
          <div className="w-full lg:w-96 grid grid-cols-2 gap-3">
            <PowerGauge
              label="Building Base"
              value={siteState.buildingLoadKw}
              max={80}
              color="amber"
              subtext="Dynamic HVAC / Power"
            />
            <PowerGauge
              label="Solar PV Gen"
              value={siteState.solarGenerationKw}
              max={35}
              color="cyan"
              subtext="Open-Meteo Irradiance"
            />
            <PowerGauge
              label="EV Charging"
              value={siteState.totalActualEvPowerKw}
              max={siteState.availableBudgetKw || 40}
              color="emerald"
              subtext="Active Bays Combined"
            />
            <PowerGauge
              label="Safety Headroom"
              value={siteState.headroomKw}
              max={72}
              color={siteState.headroomKw < 10 ? "rose" : "slate"}
              subtext="Margin Before 72 kW Cap"
            />
          </div>
        </div>
      </section>

      {/* Live Site Headroom Capacity Banner */}
      <section className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
              <h2 className="text-base font-bold text-stone-900 uppercase tracking-wider">Live Microgrid Power Balance</h2>
            </div>
            <p className="text-xs text-stone-500">
              Formula: Available Budget = 72 kW (Cap) - {siteState.buildingLoadKw} kW (Building) + {siteState.solarGenerationKw} kW (Solar) ={" "}
              <strong className="text-emerald-800 font-mono font-bold">{siteState.availableBudgetKw.toFixed(1)} kW</strong>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-500">Current Site Total:</span>
            <span className="text-base font-bold font-mono text-stone-900">
              {siteState.totalSiteLoadKw.toFixed(1)} kW / {siteState.hardOperatingCapKw} kW
            </span>
          </div>
        </div>

        {/* Proportional Multi-segment bar */}
        <div className="w-full bg-stone-100 rounded-full h-5 p-1 border border-stone-200 flex overflow-hidden">
          {/* Building load segment */}
          <div
            style={{ width: `${Math.min(100, (siteState.buildingLoadKw / siteState.hardOperatingCapKw) * 100)}%` }}
            className="bg-amber-500 h-full rounded-l-full transition-all duration-500 relative group"
            title={`Building Load: ${siteState.buildingLoadKw} kW`}
          />
          {/* EV load segment */}
          <div
            style={{ width: `${Math.min(100, (siteState.totalActualEvPowerKw / siteState.hardOperatingCapKw) * 100)}%` }}
            className="bg-emerald-600 h-full transition-all duration-500 relative group"
            title={`EV Demand: ${siteState.totalActualEvPowerKw} kW`}
          />
          {/* Solar offset indicator / Headroom */}
          <div
            style={{ width: `${Math.max(0, (siteState.headroomKw / siteState.hardOperatingCapKw) * 100)}%` }}
            className="bg-stone-300 h-full rounded-r-full transition-all duration-500"
            title={`Headroom: ${siteState.headroomKw} kW`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between text-xs text-stone-500 mt-3 pt-2 border-t border-stone-100">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-amber-500" />
            <span>Building Demand: <strong className="text-stone-800 font-mono">{siteState.buildingLoadKw} kW</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-emerald-600" />
            <span>Active EV Load: <strong className="text-stone-800 font-mono">{siteState.totalActualEvPowerKw} kW</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-sky-500" />
            <span>Solar PV Offset: <strong className="text-stone-800 font-mono">+{siteState.solarGenerationKw} kW</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-stone-400" />
            <span>Safety Headroom: <strong className="text-emerald-800 font-mono font-bold">{siteState.headroomKw} kW</strong></span>
          </div>
        </div>
      </section>

      {/* How It Works & Least Laxity First Mathematical Engine */}
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-stone-900 tracking-tight">The Least Laxity First (LLF) Engine</h2>
          <p className="text-xs text-stone-500">Why naive equal division fails, and how smart urgency allocation guarantees vehicle departure readiness</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-stone-200/80 rounded-xl p-5 space-y-3 shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">1. Real-Time Laxity Score</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              For every vehicle, laxity is calculated continuously:
            </p>
            <div className="p-2.5 bg-[#FAF8F5] rounded-lg border border-stone-200 text-[11px] font-mono text-stone-800 font-semibold">
              Laxity = HoursToDeparture - (EnergyNeeded / (MaxRate × 0.9))
            </div>
            <p className="text-[11px] text-stone-500">
              A vehicle needing 36 kWh with only 1.5 hours left has negative laxity and receives top priority.
            </p>
          </div>

          <div className="bg-white border border-stone-200/80 rounded-xl p-5 space-y-3 shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-800">
              <Gauge className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">2. Inverter & Grid Safety Rules</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Enforces physical electrical constraints on every cycle:
            </p>
            <ul className="space-y-1.5 text-xs text-stone-600">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span><strong>1.4 kW Cutoff:</strong> Sub-6A trickle is set to 0 kW to save inverters.</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span><strong>1.5 kW Ramp Limiter:</strong> Eliminates dangerous voltage spikes.</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span><strong>Starvation Protection:</strong> Bounded credits for queued EVs.</span>
              </li>
            </ul>
          </div>

          <div className="bg-white border border-stone-200/80 rounded-xl p-5 space-y-3 shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">3. AI Manager & Phone Calls</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Transparent, reassuring communication powered by Gemini 2.5 Flash:
            </p>
            <p className="text-xs text-stone-600 leading-relaxed">
              Explains throttling in plain English based on exact building demand. Includes autonomous voice call dispatch to drivers.
            </p>
            <button
              onClick={() => onNavigate("ai")}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Test AI Energy Manager</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </section>

      {/* Charging Bays Quick View & QR Code Scan */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-stone-900 tracking-tight">Charging Bays (OCPP 1.6J)</h2>
            <p className="text-xs text-stone-500">Scan QR code with mobile phone or click bay to plug in and charge</p>
          </div>
          <button
            onClick={() => onNavigate("chargers")}
            className="text-xs font-semibold text-stone-700 hover:text-stone-900 px-3 py-1.5 rounded-lg bg-white border border-stone-300 shadow-2xs cursor-pointer"
          >
            Manage All Bays →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {chargers.map((ch) => (
            <QRCodeCard
              key={ch.id}
              bayId={ch.id}
              url={`https://smart-ev.local/bay/${ch.id}`}
              onSelect={() => onSelectBay(ch.id)}
            />
          ))}
        </div>
      </section>

      {/* Hackathon Demo Presets Box */}
      <section className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <span className="text-xs font-bold font-mono text-emerald-800 uppercase tracking-wider block mb-1">
              Demo Credentials & Quick Access
            </span>
            <h3 className="text-lg font-bold text-stone-900">Pre-Loaded Active EV Sessions</h3>
          </div>
          <span className="text-xs text-stone-500 font-mono">
            Password format: Vehicle Plate or quick fill on Login
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sessions.map((s) => (
            <div
              key={s.id}
              onClick={() => onNavigate("dashboard")}
              className="p-3.5 bg-[#FAF8F5] border border-stone-200/80 hover:border-stone-300 rounded-xl cursor-pointer transition-all space-y-1.5"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-mono font-bold text-stone-900">{s.vehicleNumber}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                  s.status === "Critical" ? "bg-rose-50 text-rose-800 border-rose-200" : "bg-emerald-50 text-emerald-800 border-emerald-200"
                }`}>
                  {s.bayId}
                </span>
              </div>
              <p className="text-[11px] text-stone-500">{s.vehicleModel}</p>
              <div className="flex justify-between text-xs pt-1 border-t border-stone-200">
                <span className="text-stone-500">SOC: <strong className="text-stone-800">{Math.round(s.currentSoc)}%</strong></span>
                <span className="text-emerald-800 font-mono font-bold">{s.allocatedKw.toFixed(1)} kW</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
