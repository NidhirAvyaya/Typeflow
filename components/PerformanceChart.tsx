"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from "recharts";

export interface SeriesPoint {
  label: string;
  wpm: number;
  rawWpm?: number;
  accuracy?: number;
  errors?: number;
}

interface PerformanceChartProps {
  data: SeriesPoint[];
  height?: number;
  showRaw?: boolean;
  mode?: "area" | "line";
  yLabel?: string;
}

export function PerformanceChart({
  data,
  height = 240,
  showRaw = true,
  mode = "area",
}: PerformanceChartProps) {
  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-dashed border-white/[0.08] bg-[#0b0d11] text-xs font-mono text-[#656c7c]"
        style={{ height }}
      >
        Complete a session to plot performance data.
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        {mode === "area" ? (
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="tfBlueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="tfVioletFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              stroke="#5c6372"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#5c6372"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={[0, "auto"]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#111317",
                borderColor: "rgba(255,255,255,0.12)",
                borderRadius: "10px",
                fontSize: "12px",
                color: "#f4f5f7",
              }}
              labelStyle={{ color: "#8b92a1", marginBottom: 4 }}
            />
            {showRaw && (
              <Area
                type="monotone"
                dataKey="rawWpm"
                name="Raw WPM"
                stroke="#a78bfa"
                strokeWidth={1.6}
                strokeDasharray="4 4"
                fill="url(#tfVioletFill)"
                isAnimationActive={false}
              />
            )}
            <Area
              type="monotone"
              dataKey="wpm"
              name="Net WPM"
              stroke="#38bdf8"
              strokeWidth={2.2}
              fill="url(#tfBlueFill)"
              isAnimationActive={false}
            />
          </AreaChart>
        ) : (
          <LineChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              stroke="#5c6372"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#5c6372"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={[0, "auto"]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#111317",
                borderColor: "rgba(255,255,255,0.12)",
                borderRadius: "10px",
                fontSize: "12px",
                color: "#f4f5f7",
              }}
            />
            <Line
              type="monotone"
              dataKey="wpm"
              name="WPM"
              stroke="#38bdf8"
              strokeWidth={2.2}
              dot={{ r: 3, fill: "#38bdf8", strokeWidth: 0 }}
              isAnimationActive={false}
            />
            {showRaw && (
              <Line
                type="monotone"
                dataKey="accuracy"
                name="Accuracy %"
                stroke="#a3e635"
                strokeWidth={1.8}
                dot={{ r: 2.5, fill: "#a3e635", strokeWidth: 0 }}
                isAnimationActive={false}
              />
            )}
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
