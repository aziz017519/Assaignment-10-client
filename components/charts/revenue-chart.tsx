"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { formatCurrency } from "@/lib/utils";
import { ChartCard, CHART_TOOLTIP } from "@/components/charts/chart-card";

export interface SeriesPoint {
  label: string;
  value: number;
}

/**
 * Monthly revenue area chart. The payload shape is normalised defensively
 * so either `{ month, revenue }[]` or `{ data: [...] }` envelopes work.
 */
export function RevenueChart({
  points,
  isLoading,
  scope,
  height = 280,
}: {
  points: SeriesPoint[];
  isLoading?: boolean;
  scope?: string;
  height?: number;
}) {
  return (
    <ChartCard
      title="Revenue trend"
      subtitle={`Last 12 months${scope ? ` · ${scope}` : ""}`}
      isLoading={isLoading}
      isEmpty={!isLoading && points.length === 0}
      emptyTitle="No revenue recorded yet"
      emptyDescription="Once payments come in, the monthly trend shows up here."
      height={height}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 6, right: 8, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#751a36" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#751a36" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#eadfc9" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#83716a", fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: "#eadfc9" }}
          />
          <YAxis
            tick={{ fill: "#83716a", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={64}
            tickFormatter={(value: number) =>
              value >= 1000 ? `${Math.round(value / 1000)}k` : String(value)
            }
          />
          <Tooltip
            {...CHART_TOOLTIP}
            formatter={(value) => [formatCurrency(Number(value)), "Revenue"]}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#751a36"
            strokeWidth={2.5}
            fill="url(#revenueFill)"
            activeDot={{ r: 5, fill: "#f9a831", stroke: "#751a36", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
