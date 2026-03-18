import { DashboardData } from "@/lib/types";

type Props = {
  dashboard: DashboardData;
};

export function StatsCards({ dashboard }: Props) {
  const questStateLabel =
    dashboard.questCompletionState === "complete"
      ? "Complete"
      : dashboard.questCompletionState === "partial"
        ? "Partial"
        : "Not Started";

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <article className="card p-4">
        <p className="text-sm opacity-70">Today Points</p>
        <p className="mt-2 text-2xl font-bold">{dashboard.todayPoints}</p>
        <p className="mt-1 text-xs opacity-70">Current day total</p>
      </article>

      <article className="card p-4">
        <p className="text-sm opacity-70">Quest</p>
        <p className="mt-2 text-2xl font-bold">{questStateLabel}</p>
        <p className="mt-1 text-xs opacity-70">Bonus today: +{dashboard.todayQuestBonus}</p>
      </article>

      <article className="card p-4">
        <p className="text-sm opacity-70">Streak</p>
        <p className="mt-2 text-2xl font-bold">{dashboard.streakDays}</p>
        <p className="mt-1 text-xs opacity-70">Consecutive days</p>
      </article>

      <article className="card p-4">
        <p className="text-sm opacity-70">Cumulative</p>
        <p className="mt-2 text-2xl font-bold">{dashboard.cumulativePoints}</p>
        <p className="mt-1 text-xs opacity-70">All-time points</p>
      </article>

      <article className="card p-4">
        <p className="text-sm opacity-70">Weekly Progress</p>
        <p className="mt-2 text-2xl font-bold">{dashboard.weeklyProgressLabel}</p>
        <div className="mt-2 progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={dashboard.weeklyProgressPct}>
          <div
            className="progress-fill bg-accent"
            style={{ ["--progress-width" as string]: `${dashboard.weeklyProgressPct}%` }}
          />
        </div>
        <p className="mt-2 text-xs opacity-70">Goal {dashboard.weeklyGoal} points</p>
      </article>
    </div>
  );
}
