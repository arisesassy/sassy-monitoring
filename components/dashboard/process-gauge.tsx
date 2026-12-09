"use client";

import { useMemo } from "react";
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from "recharts";

interface ProcessGaugeProps {
  /** Progres proses 0–100 (di-clamp di dalam komponen). */
  progress: number;
  /** Caption fase/status di bawah angka, mis. "Pemanasan Menuju Target (PID Aktif)". */
  caption: string;
  /** Baris meta di bawah caption, mis. "KAIN · 60 menit". Kosong = tidak dirender. */
  meta?: string;
}

const TRACK_COLOR = "#E1E7D1";
const VALUE_COLOR = "#687A3E";

export function ProcessGauge({ progress, caption, meta }: ProcessGaugeProps) {
  const value = Math.min(
    100,
    Math.max(0, Number.isFinite(progress) ? progress : 0)
  );

  const gaugeData = useMemo(() => [{ name: "Progres", value }], [value]);

  return (
    <div className="flex flex-col items-center">
      <div
        className="w-full max-w-[340px]"
        role="img"
        aria-label={`Progres proses ${Math.round(value)} persen. ${caption}`}
      >
        <ResponsiveContainer width="100%" height={158}>
          <RadialBarChart
            data={gaugeData}
            cx="50%"
            cy="100%"
            innerRadius={86}
            outerRadius={112}
            barSize={24}
            startAngle={180}
            endAngle={0}
            margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
          >
            <PolarAngleAxis
              type="number"
              domain={[0, 100]}
              angleAxisId={0}
              tick={false}
              axisLine={false}
            />
            <RadialBar
              dataKey="value"
              angleAxisId={0}
              cornerRadius={12}
              background={{ fill: TRACK_COLOR }}
              fill={VALUE_COLOR}
              isAnimationActive={false}
            />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-1 text-5xl font-extrabold tracking-tight text-[#536331] tabular-nums">
        {Math.round(value)}
        <span className="ml-0.5 text-2xl font-bold">%</span>
      </p>
      <p className="mt-2 max-w-[300px] text-center text-sm font-medium text-[#5B6250]">
        {caption}
      </p>
      {meta && (
        <p className="mt-1 text-xs font-semibold tracking-wide text-[#767E69] tabular-nums">
          {meta}
        </p>
      )}
    </div>
  );
}
