"use client";

import dynamic from "next/dynamic";
import { useDashboard, useTopicStats } from "@/store/use-tracker-store";

const PointsChart = dynamic(
  () => import("@/components/points-chart").then((module) => module.PointsChart),
  { ssr: false },
);

const TopicChart = dynamic(
  () => import("@/components/topic-chart").then((module) => module.TopicChart),
  { ssr: false },
);

export default function AnalyticsPage() {
  const dashboard = useDashboard();
  const topicStats = useTopicStats();

  return (
    <section className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm opacity-80">Daily trend, topic depth, and weak-area visibility.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <article className="card p-4">
          <h2 className="mb-3 text-lg font-semibold">Points Per Day</h2>
          <PointsChart data={dashboard.dailyTrend} />
        </article>

        <article className="card p-4">
          <h2 className="mb-3 text-lg font-semibold">Topic Distribution</h2>
          <TopicChart data={topicStats} />
        </article>
      </div>

      <article className="card p-4">
        <h2 className="mb-2 text-lg font-semibold">Topic Time Breakdown</h2>
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {topicStats.map((item) => (
            <li key={item.topic} className="rounded-lg border border-border-color p-3">
              <p className="font-medium">{item.topic}</p>
              <p className="opacity-75">Solved: {item.count}</p>
              <p className="opacity-75">Average time: {item.avgTime} min</p>
            </li>
          ))}
          {!topicStats.length && <li className="opacity-70">Add entries to see analytics.</li>}
        </ul>
      </article>
    </section>
  );
}
