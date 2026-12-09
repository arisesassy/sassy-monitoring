"use client";

import { useMemo } from "react";
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from "recharts";

interface ProcessGaugeProps {
  /** Progres proses 0–100 (di-clamp di dalam komponen). */
  progress: number;
}

const TRACK_COLOR = "#E1E7D1";
const VALUE_COLOR = "#687A3E";

export function ProcessGauge({ progress }: ProcessGaugeProps) {
  const value = Math.min(
    100,
    Math.max(0, Number.isFinite(progress) ? progress : 0)
  );

  // Di bawah 5% sweep busur sangat kecil dan cornerRadius menghasilkan
  // serpihan terlepas dari track — tampilkan track kosong, angka tetap asli.
  const barValue = value < 5 ? 0 : value;
  const gaugeData = useMemo(
    () => [{ name: "Progres", value: barValue }],
    [barValue]
  );

  return (
    <div className="flex flex-col items-center">
      <div
        className="w-full max-w-[340px]"
        role="img"
        aria-label={`Progres proses ${Math.round(value)} persen`}
      >
        {/* cy di 86% (bukan 100%) supaya ujung busur + cap membulat
            tidak terpotong tepi bawah container. */}
        <ResponsiveContainer width="100%" height={176}>
          <RadialBarChart
            data={gaugeData}
            cx="50%"
            cy="86%"
            innerRadius={82}
            outerRadius={108}
            barSize={26}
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
              cornerRadius={13}
              background={{ fill: TRACK_COLOR }}
              fill={VALUE_COLOR}
              isAnimationActive={false}
            />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>

      {/* Tipografi sama dengan kartu metrik (Suhu Aktual/Target). */}
      <p className="mt-1 flex items-baseline text-[#536331]">
        <span className="text-5xl font-bold tracking-tight tabular-nums">
          {Math.round(value)}
        </span>
        <span className="ml-1 text-2xl font-light text-[#767E69]">%</span>
      </p>
    </div>
  );
}
