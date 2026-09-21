import React from "react";
import { Zap } from "lucide-react";

interface BatteryGaugeProps {
  currentSoc: number;
  targetSoc: number;
  isCharging: boolean;
  powerKw: number;
}

export const BatteryGauge: React.FC<BatteryGaugeProps> = ({
  currentSoc,
  targetSoc,
  isCharging,
  powerKw,
}) => {
  const radius = 64;
  const strokeWidth = 10;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;

  const currentStrokeDashoffset = circumference - (currentSoc / 100) * circumference;
  const targetAngle = (targetSoc / 100) * 360 - 90; // Starting from top

  return (
    <div className="relative flex flex-col items-center justify-center p-6 bg-white rounded-2xl border border-stone-200/80 shadow-xs">
      <div className="relative w-44 h-44 flex items-center justify-center">
        <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            stroke="#E7E2D8"
            fill="transparent"
            strokeWidth={strokeWidth}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          {/* Target marker arc */}
          <circle
            stroke="#D5CDBC"
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference * (targetSoc / 100)} ${circumference}`}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className="opacity-60"
          />
          {/* Active battery progress */}
          <circle
            stroke={currentSoc >= targetSoc ? "#059669" : currentSoc < 20 ? "#e11d48" : "#0284c7"}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            style={{ strokeDashoffset: currentStrokeDashoffset }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Inner Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {isCharging && (
            <div className="flex items-center text-emerald-700 text-xs font-bold mb-0.5 animate-pulse">
              <Zap className="w-3.5 h-3.5 mr-0.5 fill-emerald-700" />
              <span>{powerKw > 0 ? `${powerKw.toFixed(1)} kW` : "Standby"}</span>
            </div>
          )}
          <div className="flex items-baseline justify-center">
            <span className="text-4xl font-extrabold tracking-tight font-mono text-stone-900">
              {Math.round(currentSoc)}
            </span>
            <span className="text-base font-bold text-emerald-700 ml-0.5">%</span>
          </div>
          <span className="text-[11px] font-medium text-stone-500 mt-0.5">
            Target: <strong className="text-stone-800 font-mono">{targetSoc}%</strong>
          </span>
        </div>
      </div>

      <div className="w-full mt-4 flex items-center justify-between text-xs text-stone-500 border-t border-stone-100 pt-3">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-sky-600" />
          <span>Current Level</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full border border-dashed border-stone-400" />
          <span>Target ({targetSoc}%)</span>
        </div>
      </div>
    </div>
  );
};
