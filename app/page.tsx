"use client";

import dynamic from "next/dynamic";
import { BossBattleSummaryCard } from "@/components/boss-battle-summary-card";
import { FirstEntryOnboarding } from "@/components/first-entry-onboarding";
import { LeaderboardWidgets } from "@/components/leaderboard-widgets";
import { QuickAddCard } from "@/components/quick-add-card";
import { UnlockBanners } from "@/components/unlock-banners";
import { useDashboard, useTrackerStore } from "@/store/use-tracker-store";

const PointsChart = dynamic(
  () => import("@/components/points-chart").then((module) => module.PointsChart),
  { ssr: false },
);

export default function HomePage() {
  const dashboard = useDashboard();
  const entryCount = useTrackerStore((state) => state.problems.length);
  const problems = useTrackerStore((state) => state.problems);

  const recentProblems = [...problems]
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 5);

  const avgTime =
    problems.length > 0
      ? Math.round(
          problems.reduce((sum, entry) => sum + entry.timeTakenMinutes, 0) /
            problems.length,
        )
      : 0;

  return (
    <section className="space-y-6">
      <header className="sketch-wrap space-y-4">
        <h1 className="sketch-title text-center text-4xl sm:text-5xl">
          My DSA Sketchbook
        </h1>

        <div className="sketch-grid grid gap-6 xl:grid-cols-[1.1fr_1fr]">
          <div className="space-y-4">
            <article className="note note-yellow note-large">
              <p className="note-kicker">Today&apos;s Brain Busters</p>
              <div className="mt-2 flex items-end justify-between gap-4">
                <p className="text-5xl font-bold sm:text-7xl">{dashboard.todayPoints}</p>
                <div className="text-right">
                  <p className="text-3xl leading-none">
                    {dashboard.streakDays > 0 ? "🔥" : "○"}
                  </p>
                  <p className="text-sm">{dashboard.streakDays} day streak</p>
                </div>
              </div>
              <p className="mt-3 text-base">
                {dashboard.leaderboardDelta >= 0 ? "+" : ""}
                {dashboard.leaderboardDelta} vs yesterday
              </p>
            </article>

            <div className="grid gap-4 sm:grid-cols-3">
              <article className="note note-blue">
                <p className="note-kicker">Weekly Doodle</p>
                <p className="mt-2 text-2xl font-bold">
                  {dashboard.weeklyPoints}/{dashboard.weeklyGoal}
                </p>
                <p className="text-sm opacity-80">
                  {dashboard.weeklyProgressPct}% complete
                </p>
              </article>

              <article className="note note-green">
                <p className="note-kicker">Problems Cracked</p>
                <p className="mt-2 text-2xl font-bold">{problems.length}</p>
                <p className="text-sm opacity-80">
                  Level: {dashboard.currentLevel.label}
                </p>
              </article>

              <article className="note note-orange">
                <p className="note-kicker">Avg. Brain Time</p>
                <p className="mt-2 text-2xl font-bold">{avgTime} min</p>
                <p className="text-sm opacity-80">
                  Quest: {dashboard.questCompletionState}
                </p>
              </article>
            </div>
          </div>

          <aside className="pinboard">
            <p className="pinboard-title">My Thought Process</p>
            <div className="pinboard-notes">
              {recentProblems.map((entry, idx) => (
                <article
                  key={entry.id}
                  className={`pin-note ${
                    idx % 3 === 0
                      ? "note-yellow"
                      : idx % 3 === 1
                        ? "note-blue"
                        : "note-green"
                  }`}
                >
                  <p className="pin-note-title">{entry.title}</p>
                  <p className="pin-note-meta">
                    {entry.difficulty} · {entry.timeTakenMinutes}m
                  </p>
                </article>
              ))}
              {!recentProblems.length && (
                <article className="pin-note note-blue">
                  <p className="pin-note-title">No sketches yet</p>
                  <p className="pin-note-meta">
                    Add your first problem to fill this board.
                  </p>
                </article>
              )}
            </div>
          </aside>
        </div>
      </header>

      {entryCount === 0 && <FirstEntryOnboarding />}
      <QuickAddCard />
      <BossBattleSummaryCard dashboard={dashboard} />
      <UnlockBanners dashboard={dashboard} />
      <LeaderboardWidgets dashboard={dashboard} />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-4">
          <h2 className="mb-3 text-lg font-semibold">Daily Points Trend</h2>
          <PointsChart data={dashboard.dailyTrend} />
        </div>
        <div className="card p-4">
          <h2 className="mb-3 text-lg font-semibold">Today Snapshot</h2>
          <ul className="space-y-2 text-sm">
            <li>Problems solved today: {dashboard.todayProblems}</li>
            <li>Quest progress: {dashboard.questProgressLabel}</li>
            <li>Quest completion state: {dashboard.questCompletionState}</li>
            <li>Quest bonus awarded today: +{dashboard.todayQuestBonus}</li>
            <li>Weekly goal progress: {dashboard.weeklyProgressLabel}</li>
            <li>Weekly boss battle points: {dashboard.weeklyBossBattlePoints}</li>
            <li>Current level: {dashboard.currentLevel.label}</li>
            <li>Next unlock at: {dashboard.currentLevel.nextLevelAt}</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
