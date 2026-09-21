import React, { useState } from "react";
import { Zap, Key, User, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";

interface LoginPageProps {
  onLoginSuccess: (user: any) => void;
  onNavigateRegister: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLoginSuccess,
  onNavigateRegister,
}) => {
  const [vehicleNumber, setVehicleNumber] = useState("TS09AB1234");
  const [password, setPassword] = useState("NEXON123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vehicleNumber, password }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        onLoginSuccess(data.user);
      } else {
        setError(data.error || "Invalid vehicle number or password.");
      }
    } catch {
      setError("Network error connecting to auth server.");
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { plate: "TS09AB1234", pass: "NEXON123", name: "Anand Verma", role: "Driver (Bay 01)" },
    { plate: "TS07EF5678", pass: "MGZS4567", name: "Priya Sharma", role: "Driver (Bay 02)" },
    { plate: "TS08CD9012", pass: "IONIQ789", name: "Rajesh Kothari", role: "Driver (Bay 03)" },
    { plate: "OPERATOR-01", pass: "OPERATOR123", name: "Site Operator", role: "Operator Console" },
  ];

  return (
    <div className="max-w-md mx-auto py-12 px-4">
      <div className="bg-white border border-stone-200/80 rounded-3xl p-8 shadow-xs space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-700 flex items-center justify-center mx-auto shadow-xs text-white">
            <Zap className="w-6 h-6 fill-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">Access Your EV Charging</h1>
          <p className="text-xs text-stone-500">
            Sign in with your registered Vehicle Plate Number and Password
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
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
              className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-4 py-3 text-sm text-stone-900 font-mono placeholder-stone-400 focus:outline-none focus:border-emerald-600 uppercase"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your secure access password"
              className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-4 py-3 text-sm text-stone-900 font-mono placeholder-stone-400 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs uppercase tracking-wider shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{loading ? "Authenticating..." : "Sign In to Charging Console"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Fill Buttons */}
        <div className="pt-4 border-t border-stone-100 space-y-2">
          <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider block">
            Quick-Fill Demo Accounts:
          </span>
          <div className="grid grid-cols-2 gap-2">
            {demoAccounts.map((acc, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setVehicleNumber(acc.plate);
                  setPassword(acc.pass);
                }}
                className="p-2 text-left bg-[#FAF8F5] hover:bg-stone-100 border border-stone-200 rounded-xl transition-colors cursor-pointer"
              >
                <span className="text-[11px] font-mono font-bold text-stone-800 block truncate">
                  {acc.plate}
                </span>
                <span className="text-[10px] text-stone-500 block truncate">{acc.role}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="text-center pt-2">
          <p className="text-xs text-stone-500">
            First time charging?{" "}
            <button
              onClick={onNavigateRegister}
              className="text-emerald-700 hover:underline font-semibold cursor-pointer"
            >
              Register your vehicle here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
