"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { HistoryPoint } from "@/lib/hooks/use-telemetry";

const WINDOW_MS = 20 * 60 * 1000;
/** Jeda minimum untuk memutus garis (lantai; telemetri normal tiap 2 detik). */
const MIN_GAP_MS = 12_000;
const MAX_GAP_MS = 300_000;
const BAND_HALF_C = 2;
const CHART_HEIGHT = 220;

const COLOR_ACTUAL = "#5E7036";
const COLOR_TARGET = "#8B9B6C";
const COLOR_BAND = "#C9D6A8";

interface ChartPoint {
  t: number;
  temp: number | null;
  target: number | null;
  band: [number, number] | null;
}

interface TemperatureChartProps {
  data: HistoryPoint[];
  /** Tampilkan garis target + zona ±2°C (disembunyikan saat standby). */
  showTarget: boolean;
  hasReceivedData: boolean;
}

function formatClock(ms: number): string {
  return new Date(ms).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTooltipTime(ms: number): string {
  return new Date(ms).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: ChartPoint }>;
  showTarget?: boolean;
}

function ChartTooltip({ active, payload, showTarget }: ChartTooltipProps) {
  const datum =
    payload?.find((item) => item.payload && item.payload.temp !== null)
      ?.payload ?? payload?.[0]?.payload;

  if (!active || !datum || datum.temp === null) return null;

  const showTargetRow =
    showTarget !== false && datum.target !== null && datum.target !== undefined;
  const diff = showTargetRow ? datum.temp - (datum.target as number) : null;

  return (
    <div className="min-w-[170px] rounded-xl border border-[#DCE0D4] bg-[#FAFAF7] px-3.5 py-2.5 text-xs shadow-md">
      <p className="mb-1.5 font-semibold text-[#3B4132] tabular-nums">
        {formatTooltipTime(datum.t)}
      </p>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-2 text-[#767E69]">
            <span
              aria-hidden="true"
              className="inline-block h-[3px] w-3.5 rounded-full"
              style={{ backgroundColor: COLOR_ACTUAL }}
            />
            Suhu aktual
          </span>
          <span className="font-semibold text-[#2B3024] tabular-nums">
            {datum.temp.toFixed(1)}°C
          </span>
        </div>
        {showTargetRow && (
          <>
            <div className="flex items-center justify-between gap-5">
              <span className="flex items-center gap-2 text-[#767E69]">
                <span
                  aria-hidden="true"
                  className="inline-block w-3.5 border-t-[3px] border-dashed"
                  style={{ borderColor: COLOR_TARGET }}
                />
                Suhu target
              </span>
              <span className="font-semibold text-[#2B3024] tabular-nums">
                {(datum.target as number).toFixed(1)}°C
              </span>
            </div>
            {diff !== null && (
              <div className="flex items-center justify-between gap-5">
                <span className="text-[#767E69]">Selisih</span>
                <span className="font-semibold text-[#2B3024] tabular-nums">
                  {diff > 0 ? "+" : ""}
                  {diff.toFixed(1)}°C
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function TemperatureChart({
  data,
  showTarget,
  hasReceivedData,
}: TemperatureChartProps) {
  // Waktu "sekarang" untuk jendela 20 menit: diperbarui tiap 30 detik lewat
  // effect agar tidak memanggil Date.now() saat render. Sebelum tick pertama,
  // jendela berjangkar ke titik data terakhir.
  const [nowMs, setNowMs] = useState<number | null>(null);
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const { chartData, xDomain, yDomain, yTicks, lastPoint } = useMemo(() => {
    const lastRaw = data.length > 0 ? data[data.length - 1].timestamp.getTime() : 0;
    const now = nowMs ?? (lastRaw > 0 ? lastRaw : 0);
    const cutoff = now - WINDOW_MS;

    const inWindow = data
      .filter(
        (point) =>
          point.timestamp.getTime() >= cutoff &&
          Number.isFinite(point.temp)
      )
      .slice()
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    // Threshold gap adaptif: putuskan garis bila jeda > 6× interval median
    // (dijepit 12 dtk – 5 mnt). Dengan interval 2 detik hasilnya 12 detik;
    // data yang lebih jarang tidak ikut terputus per titik.
    const intervals: number[] = [];
    for (let i = 1; i < inWindow.length; i++) {
      intervals.push(
        inWindow[i].timestamp.getTime() - inWindow[i - 1].timestamp.getTime()
      );
    }
    let gapThreshold = MIN_GAP_MS;
    if (intervals.length >= 3) {
      const sortedIntervals = intervals.slice().sort((a, b) => a - b);
      const median =
        sortedIntervals[Math.floor(sortedIntervals.length / 2)];
      gapThreshold = Math.min(
        MAX_GAP_MS,
        Math.max(MIN_GAP_MS, median * 6)
      );
    }

    const points: ChartPoint[] = [];
    let minValue = Number.POSITIVE_INFINITY;
    let maxValue = Number.NEGATIVE_INFINITY;

    const consider = (value: number) => {
      if (value < minValue) minValue = value;
      if (value > maxValue) maxValue = value;
    };

    inWindow.forEach((point, index) => {
      const t = point.timestamp.getTime();
      const temp = Number(point.temp);
      consider(temp);

      const target =
        showTarget && Number.isFinite(point.target)
          ? Number(point.target)
          : null;
      if (target !== null) {
        consider(target - BAND_HALF_C);
        consider(target + BAND_HALF_C);
      }

      points.push({
        t,
        temp,
        target,
        band: target !== null ? [target - BAND_HALF_C, target + BAND_HALF_C] : null,
      });

      const next = inWindow[index + 1];
      if (next) {
        const nextT = next.timestamp.getTime();
        if (nextT - t > gapThreshold) {
          points.push({
            t: Math.round((t + nextT) / 2),
            temp: null,
            target: null,
            band: null,
          });
        }
      }
    });

    const lastValid = inWindow[inWindow.length - 1];
    const lastT = lastValid ? lastValid.timestamp.getTime() : now;
    const windowEnd = Math.max(now, lastT);

    let domainMin = 0;
    let domainMax = 10;
    let yTicks: number[] = [0, 10];
    if (Number.isFinite(minValue) && Number.isFinite(maxValue)) {
      const span = maxValue - minValue;
      const pad = Math.max(span * 0.15, 1);
      let lo = minValue - pad;
      let hi = maxValue + pad;
      if (hi - lo < 10) {
        const center = (lo + hi) / 2;
        lo = center - 5;
        hi = center + 5;
      }
      // Snap domain keluar ke kelipatan langkah "nice" (1/2/2.5/5/10)
      // supaya label sumbu bulat: 20, 40, 60, 80, 100 — bukan 23, 53, 83, 113.
      const rawStep = (hi - lo) / 4;
      const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
      const normalized = rawStep / magnitude;
      const niceNorm =
        normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10;
      let step = magnitude * niceNorm;
      let niceLo = Math.floor(lo / step) * step;
      let niceHi = Math.ceil(hi / step) * step;
      while ((niceHi - niceLo) / step > 5) {
        step *= 2;
        niceLo = Math.floor(lo / step) * step;
        niceHi = Math.ceil(hi / step) * step;
      }
      domainMin = niceLo;
      domainMax = niceHi;
      // Tick eksplisit: Recharts membuat tick sendiri dari tickCount dan
      // hasilnya tidak mengikuti domain ini (label timpang). Kunci di sini.
      yTicks = [];
      for (let v = domainMin; v <= domainMax + 1e-9; v += step) {
        yTicks.push(Number(v.toFixed(4)));
      }
    }

    return {
      chartData: points,
      xDomain: [cutoff, windowEnd] as [number, number],
      yDomain: [domainMin, domainMax] as [number, number],
      yTicks,
      lastPoint: lastValid
        ? { t: lastT, temp: Number(lastValid.temp) }
        : null,
    };
  }, [data, showTarget, nowMs]);

  if (chartData.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[#DCE0D4] bg-[#F6F7F2]/70 px-6 text-center"
        style={{ height: CHART_HEIGHT }}
      >
        <p className="text-sm font-semibold text-[#3B4132]">
          {hasReceivedData
            ? "Tidak ada data dalam 20 menit terakhir"
            : "Menunggu data telemetri"}
        </p>
        <p className="max-w-[360px] text-xs leading-relaxed text-[#767E69]">
          {hasReceivedData
            ? "Perangkat belum mengirim telemetri baru. Riwayat akan kembali tampil di sini saat alat terhubung lagi."
            : "Grafik akan muncul setelah perangkat mengirim data pertama."}
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="sr-only">
        Grafik suhu 20 menit terakhir. Suhu aktual terakhir{" "}
        {lastPoint ? `${lastPoint.temp.toFixed(1)} derajat Celsius` : "tidak tersedia"}
        {showTarget && chartData.length > 0
          ? `, dengan garis target dan zona ±${BAND_HALF_C} derajat Celsius.`
          : "."}
      </p>
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <ComposedChart
          data={chartData}
          margin={{ top: 8, right: 14, bottom: 0, left: 0 }}
        >
          <CartesianGrid
            vertical={false}
            stroke="#E1E7D1"
            strokeDasharray="3 3"
          />
          <XAxis
            dataKey="t"
            type="number"
            domain={xDomain}
            tickCount={5}
            tickFormatter={(value: number) => formatClock(Number(value))}
            tick={{ fontSize: 11, fill: "#767E69" }}
            axisLine={{ stroke: "#DCE0D4" }}
            tickLine={false}
            tickMargin={8}
          />
          <YAxis
            width={42}
            domain={yDomain}
            ticks={yTicks}
            tickFormatter={(value: number) => `${Math.round(Number(value))}°C`}
            tick={{ fontSize: 11, fill: "#767E69" }}
            axisLine={false}
            tickLine={false}
          />

          {showTarget && (
            <Area
              type="monotone"
              dataKey="band"
              name="Zona target (±2°C)"
              stroke="none"
              fill={COLOR_BAND}
              fillOpacity={0.5}
              connectNulls={false}
              isAnimationActive={false}
            />
          )}

          {showTarget && (
            <Line
              type="monotone"
              dataKey="target"
              name="Suhu Target"
              stroke={COLOR_TARGET}
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              activeDot={{
                r: 3.5,
                fill: COLOR_TARGET,
                stroke: "#FAFAF7",
                strokeWidth: 1.5,
              }}
              connectNulls={false}
              isAnimationActive={false}
            />
          )}

          <Line
            type="monotone"
            dataKey="temp"
            name="Suhu Aktual"
            stroke={COLOR_ACTUAL}
            strokeWidth={2.5}
            dot={false}
            activeDot={{
              r: 4,
              fill: COLOR_ACTUAL,
              stroke: "#FAFAF7",
              strokeWidth: 1.5,
            }}
            connectNulls={false}
            isAnimationActive={false}
          />

          {lastPoint && (
            <ReferenceDot
              x={lastPoint.t}
              y={lastPoint.temp}
              r={4.5}
              fill={COLOR_ACTUAL}
              stroke="#FAFAF7"
              strokeWidth={2}
            />
          )}

          <Tooltip
            content={<ChartTooltip showTarget={showTarget} />}
            cursor={{ stroke: "#B9BDB1", strokeDasharray: "3 3" }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
