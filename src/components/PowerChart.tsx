import React from "react";
import { PowerHistoryPoint } from "../types";

interface PowerChartProps {
  history: PowerHistoryPoint[];
  transformerLimit: number;
}

export const PowerChart: React.FC<PowerChartProps> = ({ history, transformerLimit }) => {
  // Height & Width in SVG coordinates
  const svgWidth = 600;
  const svgHeight = 220;
  const padding = { top: 25, right: 30, bottom: 35, left: 45 };

  const chartWidth = svgWidth - padding.left - padding.right;
  const chartHeight = svgHeight - padding.top - padding.bottom;

  const maxKw = Math.max(90, transformerLimit + 15);

  const getX = (index: number) => {
    if (history.length <= 1) return padding.left;
    return padding.left + (index / (history.length - 1)) * chartWidth;
  };

  const getY = (val: number) => {
    const clamped = Math.max(0, Math.min(maxKw, val));
    return padding.top + chartHeight - (clamped / maxKw) * chartHeight;
  };

  // Build path strings
  const buildPath = (key: keyof PowerHistoryPoint) => {
    if (!history.length) return "";
    return history
      .map((pt, i) => {
        const val = typeof pt[key] === "number" ? (pt[key] as number) : 0;
        return `${i === 0 ? "M" : "L"} ${getX(i).toFixed(1)} ${getY(val).toFixed(1)}`;
      })
      .join(" ");
  };

  const buildingPath = buildPath("buildingLoad");
  const evPath = buildPath("evLoad");
  const solarPath = buildPath("solarGeneration");
  const totalLoadPath = buildPath("totalLoad");

  // Grid lines
  const gridSteps = [0, 20, 40, 60, 72, 80];

  return (
    <div className="w-full bg-white border border-stone-200/80 rounded-2xl p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-sm font-bold text-stone-900 tracking-wide uppercase">Real-Time Site Power Demand Curve</h3>
          <p className="text-xs text-stone-500">Dynamic balance between building consumption, EV charging, and solar PV offset</p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-rose-600 rounded border-dashed" />
            <span className="text-stone-600">Transformer Cap ({transformerLimit} kW)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-amber-600 rounded" />
            <span className="text-stone-600">Building ({history[history.length - 1]?.buildingLoad.toFixed(1) || 48} kW)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-emerald-700 rounded" />
            <span className="text-stone-600">EV Load ({history[history.length - 1]?.evLoad.toFixed(1) || 0} kW)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 bg-sky-600 rounded" />
            <span className="text-stone-600">Solar ({history[history.length - 1]?.solarGeneration.toFixed(1) || 0} kW)</span>
          </div>
        </div>
      </div>

      <div className="relative w-full overflow-hidden">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto overflow-visible">
          {/* Horizontal Grid lines */}
          {gridSteps.map((val) => {
            const y = getY(val);
            const isLimit = val === 72;
            return (
              <g key={val}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={svgWidth - padding.right}
                  y2={y}
                  stroke={isLimit ? "#e11d48" : "#E7E2D8"}
                  strokeWidth={isLimit ? 1.5 : 1}
                  strokeDasharray={isLimit ? "4 4" : undefined}
                  className="opacity-70"
                />
                <text
                  x={padding.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  className={`text-[10px] font-mono ${isLimit ? "fill-rose-700 font-bold" : "fill-stone-500"}`}
                >
                  {val}k
                </text>
              </g>
            );
          })}

          {/* Area under Total Load */}
          {history.length > 1 && (
            <path
              d={`${totalLoadPath} L ${getX(history.length - 1)} ${getY(0)} L ${getX(0)} ${getY(0)} Z`}
              fill="url(#totalLoadGradient)"
              opacity="0.12"
            />
          )}

          {/* Lines */}
          <path d={solarPath} fill="none" stroke="#0284c7" strokeWidth="2" strokeDasharray="3 3" />
          <path d={buildingPath} fill="none" stroke="#d97706" strokeWidth="2.5" />
          <path d={evPath} fill="none" stroke="#059669" strokeWidth="2.5" />
          <path d={totalLoadPath} fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" />

          {/* Gradients */}
          <defs>
            <linearGradient id="totalLoadGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Time markers on x-axis */}
          {history.map((pt, i) => {
            if (i % Math.ceil(history.length / 5) === 0 || i === history.length - 1) {
              return (
                <text
                  key={i}
                  x={getX(i)}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  className="text-[10px] font-mono fill-stone-500"
                >
                  {pt.time}
                </text>
              );
            }
            return null;
          })}
        </svg>
      </div>
    </div>
  );
};
