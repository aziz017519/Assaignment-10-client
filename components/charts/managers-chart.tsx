"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { ChartCard, CHART_TOOLTIP } from "@/components/charts/chart-card";

export interface NamedValue {
  name: string;
  value: number;
}

/** Horizontal bar chart of bookings per catering manager. */
export function ManagersChart({
  items,
  isLoading,
  height = 300,
}: {
  items: NamedValue[];
  isLoading?: boolean;
  height?: number;
}) {
  const sorted = [...items].slice(0, 8);

  return (
    <ChartCard
      title="Bookings per manager"
      subtitle="Top partners by booking volume"
      isLoading={isLoading}
      isEmpty={!isLoading && sorted.length === 0}
      emptyTitle="No bookings yet"
      emptyDescription="Per-manager activity appears here once bookings come in."
      height={height}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={sorted}
          layout="vertical"
          margin={{ top: 4, right: 16, bottom: 4, left: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eadfc9" />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fill: "#83716a", fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: "#eadfc9" }}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={120}
            tick={{ fill: "#57453e", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            {...CHART_TOOLTIP}
            formatter={(value) => [Number(value), "Bookings"]}
          />
          <Bar dataKey="value" fill="#751a36" radius={[0, 6, 6, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
