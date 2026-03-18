import { DashboardData } from "@/lib/types";

type Props = {
  dashboard: DashboardData;
};

function statePillClass(state: DashboardData["questCompletionState"]) {
  if (state === "complete") {
    return "bg-success/15 text-success border-success/40";
  }
  if (state === "partial") {
    return "bg-warning/15 text-warning border-warning/40";
  }
  return "bg-surface-muted text-foreground/70 border-border-color";
}

export function LeaderboardWidgets({ dashboard }: Props) {
  const deltaPositive = dashboard.leaderboardDelta >= 0;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <article className="card p-4">
        <h2 className="text-lg font-semibold">Personal Leaderboard</h2>
        <p className="mt-1 text-sm opacity-80">Compete against yesterday&apos;s performance.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg border border-border-color p-3">
            <p className="opacity-70">Today</p>
            <p className="text-xl font-bold">{dashboard.todayPoints}</p>
          </div>
          <div className="rounded-lg border border-border-color p-3">
            <p className="opacity-70">Yesterday</p>
            <p className="text-xl font-bold">{dashboard.yesterdayPoints}</p>
          </div>
        </div>
        <p className={`mt-3 text-sm font-medium ${deltaPositive ? "text-success" : "text-danger"}`}>
          {deltaPositive ? "+" : ""}
          {dashboard.leaderboardDelta} vs yesterday
        </p>
        <p className="mt-1 text-xs opacity-70">Weekly boss battle points: {dashboard.weeklyBossBattlePoints}</p>
      </article>

      <article className="card p-4">
        <h2 className="text-lg font-semibold">Quest History (Last 7 Days)</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {dashboard.recentQuestDays.map((day) => (
            <li key={day.dayKey} className="flex items-center justify-between gap-2 rounded-lg border border-border-color p-2.5">
              <div>
                <p className="font-medium">{day.dayKey}</p>
                <p className="text-xs opacity-75">
                  {day.revisionCount}/2 revision, {day.newCount}/2 new, {day.timedCount}/1 timed
                </p>
              </div>
              <div className="text-right">
                <span className={`inline-block rounded-full border px-2 py-0.5 text-xs ${statePillClass(day.completionState)}`}>
                  {day.completionState}
                </span>
                <p className="mt-1 text-xs opacity-80">+{day.bonusAwarded} bonus</p>
              </div>
            </li>
          ))}
          {!dashboard.recentQuestDays.length && (
            <li className="rounded-lg border border-border-color p-3 text-sm opacity-75">
              No quest activity yet. Start logging entries to populate this timeline.
            </li>
          )}
        </ul>
      </article>
    </div>
  );
}
