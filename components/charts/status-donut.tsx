"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
} from "recharts";
import { ChartCard, CHART_COLORS, CHART_TOOLTIP } from "@/components/charts/chart-card";

export interface StatusSlice {
  name: string;
  value: number;
}

/**
 * Donut showing the booking status split. Accepts either
 * `[{ status, count }]` or a `{ Pending: 3, … }` map.
 */
export function StatusDonut({
  slices,
  isLoading,
  scope,
  height = 280,
}: {
  slices: StatusSlice[];
  isLoading?: boolean;
  scope?: string;
  height?: number;
}) {
  return (
    <ChartCard
      title="Booking statuses"
      subtitle={scope ? `Across ${scope} bookings` : "All bookings"}
      isLoading={isLoading}
      isEmpty={!isLoading && slices.length === 0}
      emptyTitle="No bookings yet"
      emptyDescription="Status breakdown appears with your first bookings."
      height={height}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={slices}
            dataKey="value"
            nameKey="name"
            innerRadius="55%"
            outerRadius="82%"
            paddingAngle={3}
            strokeWidth={0}
          >
            {slices.map((slice, index) => (
              <Cell
                key={slice.name}
                fill={CHART_COLORS[index % CHART_COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip {...CHART_TOOLTIP} />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 11, color: "#57453e" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
