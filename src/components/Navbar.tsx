import React, { useState } from "react";
import {
  Zap,
  Activity,
  Sun,
  ShieldCheck,
  Bot,
  Sliders,
  CheckCircle2,
  Menu,
  X,
  User as UserIcon,
  LogOut,
  Radio,
} from "lucide-react";
import { User, SitePowerState } from "../types";

interface NavbarProps {
  currentUser: User | null;
  siteState: SitePowerState;
  activeTab: string;
  onNavigate: (tab: string) => void;
  onLogout: () => void;
  onOpenAiCall: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  siteState,
  activeTab,
  onNavigate,
  onLogout,
  onOpenAiCall,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: "landing", label: "Overview", icon: Zap },
    { id: "dashboard", label: "Driver App", icon: UserIcon },
    { id: "operator", label: "Operator Desk", icon: Activity },
    { id: "chargers", label: "Charger Bays", icon: Radio },
    { id: "solar", label: "Solar & Microgrid", icon: Sun },
    { id: "ai", label: "AI Energy Manager", icon: Bot },
    { id: "tests", label: "Test Suite", icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div
            onClick={() => onNavigate("landing")}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-sky-600 flex items-center justify-center shadow-md shadow-emerald-600/15 group-hover:scale-105 transition-transform text-white">
              <Zap className="w-6 h-6 text-white fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-stone-900 tracking-tight">Smart EV</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Orchestrator
                </span>
              </div>
              <span className="text-[11px] text-stone-500 block font-mono">100 kVA Transformer Hub</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    isActive
                      ? "bg-emerald-50 text-emerald-900 shadow-xs border border-emerald-200 font-bold"
                      : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-emerald-700" : "text-stone-400"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Section: Headroom & User status */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Live Headroom Pill */}
            <div className="flex items-center gap-2 px-3 py-1 bg-[#FAF6F0] border border-[#E5DDD0] rounded-full text-xs shadow-xs">
              <div className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              <span className="text-stone-600 font-medium">Headroom:</span>
              <span className="font-mono font-bold text-emerald-800">
                {siteState.headroomKw.toFixed(1)} kW
              </span>
            </div>

            {/* Talk to AI Button */}
            <button
              onClick={onOpenAiCall}
              className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs"
            >
              <Bot className="w-3.5 h-3.5 text-sky-600" />
              <span>AI Call</span>
            </button>

            {/* Auth / Account Profile */}
            {currentUser ? (
              <div className="flex items-center gap-2 pl-2 border-l border-stone-200">
                <button
                  onClick={() => onNavigate("profile")}
                  className="flex items-center gap-2 text-xs font-semibold text-stone-700 hover:text-emerald-800 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center text-xs font-bold text-emerald-800">
                    {currentUser.fullName.charAt(0)}
                  </div>
                  <span className="hidden md:inline max-w-[100px] truncate">{currentUser.fullName}</span>
                </button>
                <button
                  onClick={onLogout}
                  title="Log out"
                  className="p-1.5 text-stone-400 hover:text-rose-600 transition-colors rounded-lg hover:bg-stone-100"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate("login")}
                  className="text-xs font-semibold text-stone-700 hover:text-stone-900 px-3 py-1.5 rounded-lg hover:bg-stone-100 transition-colors"
                >
                  Log In
                </button>
                <button
                  onClick={() => onNavigate("register")}
                  className="text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-1.5 rounded-lg shadow-xs transition-all"
                >
                  Register EV
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-stone-200 px-4 pt-2 pb-5 space-y-2 animate-in slide-in-from-top-2 duration-150 shadow-lg">
          <div className="flex items-center justify-between py-2 border-b border-stone-200 mb-2">
            <span className="text-xs font-mono text-stone-600">
              Site Cap: {siteState.hardOperatingCapKw} kW | Headroom: {siteState.headroomKw} kW
            </span>
            <span className="text-[10px] font-mono bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded">
              {siteState.allocationMode}
            </span>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-emerald-50 text-emerald-900 border border-emerald-200 font-bold"
                    : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-emerald-700" : "text-stone-400"}`} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-3 border-t border-stone-200 flex items-center justify-between">
            {currentUser ? (
              <div className="flex items-center justify-between w-full">
                <span className="text-xs text-stone-700 font-mono">
                  {currentUser.fullName} ({currentUser.vehicleNumber})
                </span>
                <button
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-xs text-rose-600 font-semibold"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="flex gap-2 w-full">
                <button
                  onClick={() => {
                    onNavigate("login");
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2 text-center text-xs font-semibold text-stone-700 bg-stone-100 rounded-lg border border-stone-200"
                >
                  Log In
                </button>
                <button
                  onClick={() => {
                    onNavigate("register");
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2 text-center text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-xs"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
