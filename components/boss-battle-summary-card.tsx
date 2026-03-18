import { DashboardData } from "@/lib/types";

type Props = {
  dashboard: DashboardData;
};

function resultLabel(result: DashboardData["bossBattleSummary"]["currentWeekResult"]) {
  if (result === "not-logged") {
    return "Not logged";
  }
  if (result === "attempted") {
    return "Attempted";
  }
  if (result === "solved1") {
    return "Solved 1";
  }
  if (result === "solved2") {
    return "Solved 2";
  }
  return "Solved all";
}

export function BossBattleSummaryCard({ dashboard }: Props) {
  const summary = dashboard.bossBattleSummary;

  return (
    <article className="card p-4">
      <h2 className="text-lg font-semibold">Boss Battle Summary</h2>
      <p className="mt-1 text-sm opacity-80">Current week result, 4-week trend, and goal contribution.</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-border-color p-3">
          <p className="text-xs uppercase opacity-70">Current Week</p>
          <p className="mt-1 text-sm font-medium">{summary.currentWeekKey}</p>
          <p className="mt-1 text-lg font-semibold">{resultLabel(summary.currentWeekResult)}</p>
        </div>
        <div className="rounded-lg border border-border-color p-3">
          <p className="text-xs uppercase opacity-70">Points</p>
          <p className="mt-2 text-2xl font-bold">{summary.currentWeekPoints}</p>
        </div>
        <div className="rounded-lg border border-border-color p-3">
          <p className="text-xs uppercase opacity-70">Weekly Goal Contribution</p>
          <p className="mt-2 text-2xl font-bold">{summary.contributionToGoalPct}%</p>
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-sm font-medium">Last 4 Weeks Trend</p>
        <ul className="space-y-2">
          {summary.last4WeeksTrend.map((point) => {
            const widthPct = Math.min(100, point.points);
            return (
              <li key={point.weekKey} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span>{point.weekKey}</span>
                  <span>{point.points} pts</span>
                </div>
                <div className="h-2 rounded-full bg-surface-muted">
                  <div
                    className="h-2 rounded-full bg-accent"
                    style={{ width: `${widthPct}%` }}
                    aria-hidden="true"
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}
