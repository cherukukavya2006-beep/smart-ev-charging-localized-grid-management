import React, { useState } from "react";
import { User, ShieldCheck, Key, Save, CheckCircle2 } from "lucide-react";
import { User as UserType } from "../types";

interface ProfilePageProps {
  currentUser: UserType | null;
  onUpdateProfile: (updated: Partial<UserType>) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  currentUser,
  onUpdateProfile,
}) => {
  const [fullName, setFullName] = useState(currentUser?.fullName || "Anand Verma");
  const [mobile, setMobile] = useState(currentUser?.mobile || "+91 98490 12345");
  const [email, setEmail] = useState(currentUser?.email || "anand.verma@example.com");
  const [vehicleModel, setVehicleModel] = useState(currentUser?.vehicleModel || "Tata Nexon EV Max");
  const [targetSoc, setTargetSoc] = useState(currentUser?.defaultTargetSoc || 80);
  const [departureTime, setDepartureTime] = useState(currentUser?.defaultDepartureTime || "15:00");
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      fullName,
      mobile,
      email,
      vehicleModel,
      defaultTargetSoc: targetSoc,
      defaultDepartureTime: departureTime,
    });
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2500);
  };

  return (
    <div className="max-w-xl mx-auto py-10 space-y-6">
      <div className="bg-white border border-stone-200/80 rounded-3xl p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-4 border-b border-stone-100 pb-5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-700 flex items-center justify-center text-white font-bold text-xl shadow-xs">
            {fullName.charAt(0)}
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-stone-900">{fullName}</h1>
            <span className="text-xs font-mono text-emerald-800 font-semibold">
              Vehicle Plate: {currentUser?.vehicleNumber || "TS09AB1234"}
            </span>
          </div>
        </div>

        {success && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4" />
            <span>Profile and charging preferences updated!</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-stone-700 uppercase tracking-wider block mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-3 py-2 text-stone-900 font-medium focus:outline-none focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="font-bold text-stone-700 uppercase tracking-wider block mb-1">
                Mobile Number
              </label>
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-3 py-2 text-stone-900 font-mono focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-stone-700 uppercase tracking-wider block mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-stone-700 uppercase tracking-wider block mb-1">
                EV Model
              </label>
              <input
                type="text"
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="font-bold text-stone-700 uppercase tracking-wider block mb-1">
                Battery Pack Size
              </label>
              <input
                type="text"
                disabled
                value={`${currentUser?.batteryKwh || 60} kWh`}
                className="w-full bg-stone-100 border border-stone-200 rounded-xl px-3 py-2 text-stone-600 font-mono"
              />
            </div>
          </div>

          <div className="p-4 bg-[#FAF8F5] rounded-xl border border-stone-200/80 space-y-3">
            <span className="font-semibold text-stone-700 block uppercase tracking-wider">
              Default Charging Target
            </span>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] text-stone-500 block mb-1">Target SOC (%)</label>
                <input
                  type="number"
                  min="50"
                  max="100"
                  value={targetSoc}
                  onChange={(e) => setTargetSoc(Number(e.target.value))}
                  className="w-full bg-white border border-stone-300 rounded-lg px-2.5 py-1.5 text-stone-900 font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] text-stone-500 block mb-1">Typical Departure</label>
                <input
                  type="time"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className="w-full bg-white border border-stone-300 rounded-lg px-2.5 py-1.5 text-stone-900 font-mono"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold uppercase tracking-wider shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </form>
      </div>
    </div>
  );
};
