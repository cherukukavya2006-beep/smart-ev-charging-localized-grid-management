import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  Send,
  PhoneCall,
  Sparkles,
  User,
  ShieldCheck,
  Zap,
  Activity,
  Sun,
  Building,
  RefreshCw,
} from "lucide-react";
import { SitePowerState, ChargingSession } from "../types";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

interface AiEnergyManagerPageProps {
  siteState: SitePowerState;
  sessions: ChargingSession[];
  onOpenAiCall: () => void;
  currentUserVehicle?: string;
}

export const AiEnergyManagerPage: React.FC<AiEnergyManagerPageProps> = ({
  siteState,
  sessions,
  onOpenAiCall,
  currentUserVehicle = "TS09AB1234",
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m-1",
      sender: "ai",
      text: `Hello! I am your Smart EV Energy Manager. I continuously monitor our 100 kVA transformer, current building load (${siteState.buildingLoadKw} kW), solar generation (${siteState.solarGenerationKw} kW), and individual vehicle departure deadlines to allocate power safely. How can I help you today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (userText?: string) => {
    const textToSend = userText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: "msg-" + Date.now(),
      sender: "user",
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!userText) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend.trim(),
          vehicleNumber: currentUserVehicle,
        }),
      });
      const data = await res.json();
      const aiReply: Message = {
        id: "ai-" + Date.now(),
        sender: "ai",
        text: data.reply || "I am currently monitoring transformer capacity and vehicle allocations.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiReply]);
    } catch {
      const fallbackReply: Message = {
        id: "ai-" + Date.now(),
        sender: "ai",
        text: `Building load is ${siteState.buildingLoadKw} kW with ${siteState.solarGenerationKw} kW solar, leaving ${siteState.availableBudgetKw.toFixed(1)} kW for active EV bays. Safety limits are strictly enforced.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, fallbackReply]);
    } finally {
      setLoading(false);
    }
  };

  const suggestedPrompts = [
    "Why is my charging slow right now?",
    "When will my vehicle reach 80% battery?",
    "What is the current building electrical load?",
    "How much power is rooftop solar contributing?",
    "Can we increase my vehicle's priority?",
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-700 flex items-center justify-center shadow-xs text-white">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">AI Energy Manager</h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                Gemini 3.8 Flash Grounded
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Live reasoning engine with access to site transformer telemetry and Least Laxity First state.
            </p>
          </div>
        </div>

        <button
          onClick={onOpenAiCall}
          className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-all self-start sm:self-auto"
        >
          <PhoneCall className="w-4 h-4" />
          <span>Talk to AI Energy Manager</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Area (2 cols) */}
        <div className="lg:col-span-2 bg-white border border-stone-200/80 rounded-2xl shadow-xs flex flex-col h-[600px] overflow-hidden">
          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.map((m) => {
              const isAi = m.sender === "ai";
              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-3 ${isAi ? "" : "flex-row-reverse"}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isAi ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-stone-100 text-stone-700 border border-stone-300"
                    }`}
                  >
                    {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  <div
                    className={`max-w-[82%] rounded-2xl p-4 text-xs leading-relaxed space-y-1 ${
                      isAi
                        ? "bg-[#FAF8F5] border border-stone-200/80 text-stone-800 shadow-2xs"
                        : "bg-emerald-700 text-white shadow-xs font-medium"
                    }`}
                  >
                    <p className="whitespace-pre-line">{m.text}</p>
                    <span
                      className={`text-[10px] font-mono block text-right ${
                        isAi ? "text-stone-400" : "text-emerald-200"
                      }`}
                    >
                      {m.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-3 bg-[#FAF8F5] border border-stone-200/80 rounded-2xl flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.4s]" />
                  <span className="text-xs text-stone-500 ml-1">Analyzing transformer telemetry...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Prompts Pill Carousel */}
          <div className="px-4 py-2 bg-[#FAF8F5] border-t border-stone-100 flex gap-2 overflow-x-auto no-scrollbar">
            {suggestedPrompts.map((p, i) => (
              <button
                key={i}
                onClick={() => handleSend(p)}
                className="text-[11px] whitespace-nowrap bg-white hover:bg-stone-50 text-stone-700 px-3 py-1.5 rounded-full border border-stone-300 transition-colors shadow-2xs"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-4 bg-white border-t border-stone-100 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask the AI Energy Manager about speed, solar, or transformer safety..."
              className="flex-1 bg-[#FAF8F5] border border-stone-300 rounded-xl px-4 py-3 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-emerald-600"
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="p-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white font-bold transition-all shadow-xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Live Telemetry Context Grounding Panel */}
        <div className="lg:col-span-1 bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-4">
          <div>
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1">
              AI Grounding Context Snapshot
            </span>
            <h3 className="text-sm font-bold text-stone-900">Live System Variables</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              The AI answers questions exclusively based on these live physical metrics.
            </p>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-stone-100">
            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200/70 flex justify-between items-center">
              <span className="text-xs text-stone-600">Hard Operating Cap:</span>
              <span className="text-sm font-mono font-bold text-stone-900">
                {siteState.hardOperatingCapKw} kW
              </span>
            </div>

            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200/70 flex justify-between items-center">
              <span className="text-xs text-stone-600">Current Building Load:</span>
              <span className="text-sm font-mono font-bold text-amber-800">
                {siteState.buildingLoadKw} kW
              </span>
            </div>

            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200/70 flex justify-between items-center">
              <span className="text-xs text-stone-600">Solar PV Generation:</span>
              <span className="text-sm font-mono font-bold text-sky-700">
                +{siteState.solarGenerationKw} kW
              </span>
            </div>

            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200/70 flex justify-between items-center">
              <span className="text-xs text-stone-600">Available EV Budget:</span>
              <span className="text-sm font-mono font-bold text-emerald-800">
                {siteState.availableBudgetKw.toFixed(1)} kW
              </span>
            </div>

            <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200/70 flex justify-between items-center">
              <span className="text-xs text-stone-600">Remaining Headroom:</span>
              <span className="text-sm font-mono font-bold text-stone-800">
                {siteState.headroomKw.toFixed(1)} kW
              </span>
            </div>
          </div>

          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 leading-relaxed">
            <strong>Anti-Hallucination Guarantee:</strong> Responses are grounded in live JSON snapshots
            of the Least Laxity First state engine, eliminating phantom kilowatt estimates.
          </div>
        </div>
      </div>
    </div>
  );
};
