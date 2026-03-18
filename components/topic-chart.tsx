"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { TopicPoint } from "@/lib/types";

type Props = {
  data: TopicPoint[];
};

const COLORS = ["#e36414", "#2a9d8f", "#f4a261", "#bc4749", "#5f0f40", "#0f4c5c"];

export function TopicChart({ data }: Props) {
  const prepared = data.slice(0, 6).map((item) => ({ name: item.topic, value: item.count }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={prepared} dataKey="value" nameKey="name" outerRadius={96} label>
            {prepared.map((entry, idx) => (
              <Cell key={`topic-${entry.name}`} fill={COLORS[idx % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
