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

/** Horizontal bar chart of the most booked / highest earning packages. */
export function PopularPackagesChart({
  items,
  isLoading,
  metric = "bookings",
  height = 300,
}: {
  items: NamedValue[];
  isLoading?: boolean;
  metric?: "bookings" | "revenue";
  height?: number;
}) {
  const sorted = [...items].slice(0, 7);

  return (
    <ChartCard
      title="Popular packages"
      subtitle={`By ${metric}`}
      isLoading={isLoading}
      isEmpty={!isLoading && sorted.length === 0}
      emptyTitle="Not enough data yet"
      emptyDescription="Package rankings appear once customers start booking."
      height={height}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={sorted}
          layout="vertical"
          margin={{ top: 0, right: 16, left: 8, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#eadfc9" horizontal={false} />
          <XAxis
            type="number"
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
            formatter={(value) => [
              metric === "revenue" ? `৳${Number(value).toLocaleString()}` : Number(value),
              metric === "revenue" ? "Revenue" : "Bookings",
            ]}
          />
          <Bar
            dataKey="value"
            fill="#f9a831"
            radius={[0, 6, 6, 0]}
            barSize={18}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
