"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Bar,
  ComposedChart,
  Legend,
} from "recharts";
import type { HourRecord } from "@/types/parking";

type Props = {
  data: HourRecord[];
};

export function OccupancyChart({ data }: Props) {
  return (
    <div style={{ width: "100%", height: 380 }}>
      <ResponsiveContainer>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.12)" />
          <XAxis dataKey="label" stroke="#9fb3cb" />
          <YAxis stroke="#9fb3cb" />
          <Tooltip
            contentStyle={{
              background: "#0f1c2f",
              border: "1px solid rgba(173,188,212,0.2)",
              borderRadius: 14,
            }}
          />
          <Legend />
          <Bar dataKey="available" name="Available" fill="#1d4ed8" radius={[8, 8, 0, 0]} />
          <Line type="monotone" dataKey="occupied" name="Occupied" stroke="#6ee7b7" strokeWidth={3} dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
