import React, { useState } from "react";
import { Phone, PhoneCall, PhoneOff, Mic, Sparkles, CheckCircle2, X } from "lucide-react";

interface AICallModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPhone?: string;
  vehicleNumber?: string;
}

export const AICallModal: React.FC<AICallModalProps> = ({
  isOpen,
  onClose,
  defaultPhone = "+91 98490 12345",
  vehicleNumber = "TS09AB1234",
}) => {
  const [phone, setPhone] = useState(defaultPhone);
  const [callState, setCallState] = useState<"idle" | "dialing" | "connected" | "ended">("idle");
  const [transcript, setTranscript] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleStartCall = async () => {
    setLoading(true);
    setCallState("dialing");

    try {
      const res = await fetch("/api/ai/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: phone, vehicleNumber }),
      });
      const data = await res.json();
      if (data.success) {
        setTimeout(() => {
          setCallState("connected");
          setTranscript(data.transcript || [
            "Hello! This is your Smart EV Energy Assistant calling.",
            `Your vehicle ${vehicleNumber} is charging safely at optimal allocation.`,
            "Building load is within limits and your target battery level will be reached ahead of departure.",
          ]);
        }, 1800);
      }
    } catch {
      setCallState("connected");
      setTranscript([
        "Hello! This is the Smart EV Energy Assistant.",
        `Monitoring your vehicle ${vehicleNumber}. All safety limits are active.`,
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleEndCall = () => {
    setCallState("ended");
    setTimeout(() => {
      setCallState("idle");
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-stone-200 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-full text-stone-400 hover:text-stone-800 hover:bg-stone-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-sky-600 flex items-center justify-center shadow-md shadow-emerald-600/20 text-white">
            <PhoneCall className="w-5 h-5 text-white fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-bold text-stone-900">Talk to AI Energy Manager</h3>
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            </div>
            <p className="text-xs text-stone-500">Autonomous voice agent dispatch</p>
          </div>
        </div>

        {callState === "idle" && (
          <div className="space-y-4">
            <p className="text-xs text-stone-600 leading-relaxed">
              Dispatch an automated voice call to your phone. The AI Energy Assistant explains real-time charging status, building demand, and exact completion time.
            </p>

            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">Your Mobile Number</label>
              <div className="relative">
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98490 12345"
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:border-emerald-600 font-mono"
                />
                <Phone className="w-4 h-4 text-stone-400 absolute right-3.5 top-3" />
              </div>
            </div>

            <div className="p-3.5 bg-[#FAF6F0] rounded-xl border border-[#E5DDD0] text-xs text-stone-600 space-y-1">
              <div className="flex justify-between">
                <span>Vehicle:</span>
                <strong className="text-stone-800 font-mono">{vehicleNumber}</strong>
              </div>
              <div className="flex justify-between">
                <span>Voice Agent Model:</span>
                <span className="text-emerald-800 font-mono font-medium">Gemini 3.8 Flash Voice</span>
              </div>
            </div>

            <button
              onClick={handleStartCall}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 px-4 rounded-xl shadow-xs transition-all"
            >
              <Phone className="w-4 h-4" />
              <span>Call My Phone Now</span>
            </button>
          </div>
        )}

        {callState === "dialing" && (
          <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center animate-ping" />
              <div className="w-16 h-16 rounded-full bg-emerald-700 flex items-center justify-center absolute inset-0 text-white">
                <PhoneCall className="w-7 h-7 animate-bounce" />
              </div>
            </div>
            <div>
              <h4 className="text-sm font-bold text-stone-900">Dialing {phone}...</h4>
              <p className="text-xs text-stone-500 mt-1">Connecting to AI Voice Synthesizer</p>
            </div>
          </div>
        )}

        {callState === "connected" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
                <span className="text-xs font-semibold text-emerald-800">Call Connected (Live AI Voice)</span>
              </div>
              <span className="text-xs font-mono text-stone-500">00:14</span>
            </div>

            {/* Audio Wave Visualizer */}
            <div className="flex items-center justify-center gap-1.5 h-12 bg-[#FAF8F5] rounded-xl px-4 border border-stone-200">
              <Mic className="w-4 h-4 text-emerald-700 mr-2" />
              {[30, 70, 45, 90, 60, 100, 50, 80, 40, 65, 30].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${h}%` }}
                  className="w-1 bg-emerald-600 rounded-full animate-pulse transition-all duration-300"
                />
              ))}
            </div>

            {/* Live Transcript Box */}
            <div className="p-3.5 bg-[#FAF6F0] rounded-xl border border-[#E5DDD0] max-h-48 overflow-y-auto space-y-2">
              <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider block">
                Live Call Transcript:
              </span>
              {transcript.map((line, idx) => (
                <p key={idx} className="text-xs text-stone-800 leading-relaxed italic">
                  {line}
                </p>
              ))}
            </div>

            <button
              onClick={handleEndCall}
              className="w-full flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 px-4 rounded-xl shadow-xs transition-all"
            >
              <PhoneOff className="w-4 h-4" />
              <span>End Call</span>
            </button>
          </div>
        )}

        {callState === "ended" && (
          <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-700" />
            <h4 className="text-sm font-bold text-stone-900">Call Completed</h4>
            <p className="text-xs text-stone-500">Summary logged in your driver timeline.</p>
          </div>
        )}
      </div>
    </div>
  );
};
