import React, { useState } from "react";
import { Zap, ShieldCheck, CheckCircle2, Copy, Check, ArrowRight } from "lucide-react";

interface RegisterPageProps {
  onRegisterSuccess: (user: any) => void;
  onNavigateLogin: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onRegisterSuccess,
  onNavigateLogin,
}) => {
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleModel, setVehicleModel] = useState("Tata Nexon EV");
  const [currentSoc, setCurrentSoc] = useState(30);
  const [targetSoc, setTargetSoc] = useState(80);
  const [departureTime, setDepartureTime] = useState("18:00");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [createdCredentials, setCreatedCredentials] = useState<{
    vehicleNumber: string;
    password: string;
    user: any;
  } | null>(null);

  const [copied, setCopied] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          mobile,
          vehicleNumber,
          vehicleModel,
          currentSoc,
          targetSoc,
          departureTime,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCreatedCredentials({
          vehicleNumber: data.vehicleNumber,
          password: data.generatedPassword,
          user: data.user,
        });
      } else {
        setError(data.error || "Registration failed.");
      }
    } catch {
      setError("Network error contacting registration endpoint.");
    } finally {
      setLoading(false);
    }
  };

  const copyPassword = () => {
    if (createdCredentials) {
      navigator.clipboard.writeText(createdCredentials.password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-lg mx-auto py-12 px-4">
      <div className="bg-white border border-stone-200/80 rounded-3xl p-8 shadow-xs space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-700 flex items-center justify-center mx-auto shadow-xs text-white">
            <Zap className="w-6 h-6 fill-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">Register EV & Driver</h1>
          <p className="text-xs text-stone-500">
            Onboards your electric vehicle into the Least Laxity First smart charging system.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl font-medium">
            {error}
          </div>
        )}

        {createdCredentials ? (
          <div className="space-y-6 p-6 bg-[#FAF8F5] rounded-2xl border border-emerald-300 text-center animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-stone-900">Registration Successful!</h3>
              <p className="text-xs text-stone-500">
                Your secure charging credentials have been generated:
              </p>
            </div>

            <div className="p-4 bg-white rounded-xl border border-stone-200/80 space-y-3 text-left shadow-2xs">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 block">
                  Vehicle Plate Number (Username)
                </span>
                <span className="text-base font-mono font-bold text-stone-900">
                  {createdCredentials.vehicleNumber}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 block">
                  Auto-Generated Password
                </span>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xl font-mono font-extrabold text-emerald-800 tracking-wider">
                    {createdCredentials.password}
                  </span>
                  <button
                    onClick={copyPassword}
                    className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => onRegisterSuccess(createdCredentials.user)}
              className="w-full py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs uppercase tracking-wider shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Proceed to Driver Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Anand Verma"
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1">
                  Mobile Number
                </label>
                <input
                  type="text"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98490 12345"
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-emerald-600 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-emerald-600 uppercase font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-1">
                  EV Model
                </label>
                <select
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-none focus:border-emerald-600"
                >
                  <option value="Tata Nexon EV Max">Tata Nexon EV Max (40.5 kWh)</option>
                  <option value="MG ZS EV">MG ZS EV (50.3 kWh)</option>
                  <option value="Hyundai Ioniq 5">Hyundai Ioniq 5 (72.6 kWh)</option>
                  <option value="BYD Atto 3">BYD Atto 3 (60.5 kWh)</option>
                  <option value="Mahindra XUV400">Mahindra XUV400 (39.4 kWh)</option>
                  <option value="Standard EV">Other EV (60.0 kWh)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 p-3.5 bg-[#FAF8F5] rounded-xl border border-stone-200/80">
              <div>
                <label className="text-[11px] font-semibold text-stone-600 block mb-1">Current SOC</label>
                <input
                  type="number"
                  min="5"
                  max="95"
                  value={currentSoc}
                  onChange={(e) => setCurrentSoc(Number(e.target.value))}
                  className="w-full bg-white border border-stone-300 rounded-lg px-2.5 py-1.5 text-xs text-stone-900 font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-stone-600 block mb-1">Target SOC</label>
                <input
                  type="number"
                  min="50"
                  max="100"
                  value={targetSoc}
                  onChange={(e) => setTargetSoc(Number(e.target.value))}
                  className="w-full bg-white border border-stone-300 rounded-lg px-2.5 py-1.5 text-xs text-stone-900 font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-stone-600 block mb-1">Departure</label>
                <input
                  type="time"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className="w-full bg-white border border-stone-300 rounded-lg px-2 py-1.5 text-xs text-stone-900 font-mono"
                />
              </div>
            </div>

            <p className="text-[11px] text-stone-500">
              * A secure 8-character password will be automatically generated and displayed upon registration.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs uppercase tracking-wider shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{loading ? "Registering..." : "Generate Password & Register"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center pt-2">
              <p className="text-xs text-stone-500">
                Already registered?{" "}
                <button
                  type="button"
                  onClick={onNavigateLogin}
                  className="text-emerald-700 hover:underline font-semibold cursor-pointer"
                >
                  Log in with Vehicle Number
                </button>
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
