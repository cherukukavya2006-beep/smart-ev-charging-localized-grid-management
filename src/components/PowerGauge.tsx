import React from "react";

interface PowerGaugeProps {
  label: string;
  value: number;
  max: number;
  unit?: string;
  color?: "emerald" | "cyan" | "amber" | "rose" | "slate";
  subtext?: string;
}

export const PowerGauge: React.FC<PowerGaugeProps> = ({
  label,
  value,
  max,
  unit = "kW",
  color = "emerald",
  subtext,
}) => {
  const clamped = Math.max(0, Math.min(value, max));
  const percent = max > 0 ? (clamped / max) * 100 : 0;

  const colorMap = {
    emerald: {
      stroke: "#059669",
      glow: "rgba(5, 150, 105, 0.15)",
      text: "text-emerald-800",
      badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    },
    cyan: {
      stroke: "#0284c7",
      glow: "rgba(2, 132, 199, 0.15)",
      text: "text-sky-800",
      badge: "bg-sky-50 text-sky-800 border-sky-200",
    },
    amber: {
      stroke: "#d97706",
      glow: "rgba(217, 119, 6, 0.15)",
      text: "text-amber-800",
      badge: "bg-amber-50 text-amber-900 border-amber-200",
    },
    rose: {
      stroke: "#e11d48",
      glow: "rgba(225, 29, 72, 0.15)",
      text: "text-rose-800",
      badge: "bg-rose-50 text-rose-800 border-rose-200",
    },
    slate: {
      stroke: "#64748b",
      glow: "rgba(100, 116, 139, 0.15)",
      text: "text-stone-700",
      badge: "bg-stone-100 text-stone-700 border-stone-200",
    },
  };

  const c = colorMap[color] || colorMap.emerald;

  // Arc calculation for semi-circle gauge
  const radius = 42;
  const circumference = Math.PI * radius; // Half-circle
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className="bg-white border border-stone-200/80 rounded-2xl p-4 flex flex-col items-center justify-between relative overflow-hidden shadow-xs hover:shadow-md hover:border-stone-300 transition-all">
      <div className="w-full flex items-center justify-between mb-1">
        <span className="text-xs font-bold uppercase tracking-wider text-stone-600">{label}</span>
        <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full border ${c.badge}`}>
          {Math.round(percent)}%
        </span>
      </div>

      <div className="relative w-36 h-20 flex items-end justify-center my-1">
        <svg viewBox="0 0 100 55" className="w-full h-full overflow-visible">
          {/* Background track */}
          <path
            d="M 10,50 A 40,40 0 0,1 90,50"
            fill="none"
            stroke="#E7E2D8"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Active arc */}
          <path
            d="M 10,50 A 40,40 0 0,1 90,50"
            fill="none"
            stroke={c.stroke}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
            style={{ filter: `drop-shadow(0 1px 4px ${c.glow})` }}
          />
        </svg>

        <div className="absolute bottom-0 flex flex-col items-center">
          <div className="flex items-baseline">
            <span className={`text-2xl font-extrabold font-mono tracking-tight ${c.text}`}>{value.toFixed(1)}</span>
            <span className="text-xs font-semibold text-stone-500 ml-1">{unit}</span>
          </div>
        </div>
      </div>

      <div className="w-full text-center mt-1 border-t border-stone-100 pt-2">
        <span className="text-[11px] text-stone-500 truncate block font-medium">
          {subtext || `Cap: ${max} ${unit}`}
        </span>
      </div>
    </div>
  );
};
