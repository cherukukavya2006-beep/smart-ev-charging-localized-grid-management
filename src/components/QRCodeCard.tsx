import React from "react";
import { QrCode, ExternalLink } from "lucide-react";

interface QRCodeCardProps {
  bayId: string;
  url: string;
  onSelect?: () => void;
}

export const QRCodeCard: React.FC<QRCodeCardProps> = ({ bayId, url, onSelect }) => {
  // Deterministic SVG QR-like pattern based on bayId
  const hash = bayId.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const size = 7;
  const grid: boolean[][] = [];

  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      // Corners are always finder patterns
      const isFinderTL = (r <= 2 && c <= 2);
      const isFinderTR = (r <= 2 && c >= size - 3);
      const isFinderBL = (r >= size - 3 && c <= 2);
      if (isFinderTL || isFinderTR || isFinderBL) {
        row.push(true);
      } else {
        const val = (r * size + c * 3 + hash) % 3 === 0;
        row.push(val);
      }
    }
    grid.push(row);
  }

  return (
    <div
      onClick={onSelect}
      className="bg-white border border-stone-200/80 hover:border-emerald-600 rounded-2xl p-4 flex flex-col items-center justify-between cursor-pointer transition-all hover:shadow-md shadow-xs group"
    >
      <div className="w-full flex items-center justify-between mb-2">
        <span className="text-xs font-bold font-mono text-emerald-800">{bayId}</span>
        <ExternalLink className="w-3.5 h-3.5 text-stone-400 group-hover:text-emerald-700 transition-colors" />
      </div>

      {/* SVG QR Visual */}
      <div className="p-3 bg-[#FAF8F5] border border-stone-200/70 rounded-xl shadow-xs my-2">
        <svg viewBox="0 0 70 70" width="80" height="80" className="shape-rendering-crispEdges">
          {grid.map((row, r) =>
            row.map((active, c) =>
              active ? (
                <rect key={`${r}-${c}`} x={c * 10} y={r * 10} width="10" height="10" fill="#292524" />
              ) : null
            )
          )}
        </svg>
      </div>

      <div className="text-center mt-1">
        <span className="text-[11px] font-semibold text-stone-800 block">Scan to Charge</span>
        <span className="text-[9px] font-mono text-stone-500 truncate max-w-[130px] block">
          /bay/{bayId}
        </span>
      </div>
    </div>
  );
};
