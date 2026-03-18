import { DashboardData } from "@/lib/types";

type Props = {
  dashboard: DashboardData;
};

export function UnlockBanners({ dashboard }: Props) {
  const hard = dashboard.unlocks.hardProblems;
  const topic = dashboard.unlocks.topicByStreak;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <article
        className={`card p-4 ${hard.unlocked ? "border-success/70 bg-success/10" : "border-warning/70 bg-warning/10"}`}
      >
        <p className="text-xs font-semibold uppercase tracking-wide opacity-70">Difficulty Unlock</p>
        <h3 className="mt-1 text-lg font-semibold">
          {hard.unlocked ? "Hard Problems Unlocked" : "Hard Problems Locked"}
        </h3>
        <p className="mt-1 text-sm opacity-85">Progress: {hard.progressLabel}</p>
        <div className="mt-2 progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={hard.progressPct}>
          <div
            className="progress-fill bg-warning"
            style={{ ["--progress-width" as string]: `${hard.progressPct}%` }}
          />
        </div>
        <p className="mt-1 text-sm opacity-85">
          {hard.unlocked ? "You can push hard sets now." : `${hard.remaining} medium solves to unlock.`}
        </p>
        <p className="mt-2 rounded-lg border border-border-color/80 bg-surface px-3 py-2 text-sm">
          Next action: {hard.actionPrompt}
        </p>
      </article>

      <article
        className={`card p-4 ${topic.unlocked ? "border-success/70 bg-success/10" : "border-accent/70 bg-accent/10"}`}
      >
        <p className="text-xs font-semibold uppercase tracking-wide opacity-70">Topic Unlock</p>
        <h3 className="mt-1 text-lg font-semibold">
          {topic.unlocked ? "New Topic Unlocked" : "New Topic Locked"}
        </h3>
        <p className="mt-1 text-sm opacity-85">Progress: {topic.progressLabel}</p>
        <div className="mt-2 progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={topic.progressPct}>
          <div
            className="progress-fill bg-accent"
            style={{ ["--progress-width" as string]: `${topic.progressPct}%` }}
          />
        </div>
        <p className="mt-1 text-sm opacity-85">
          {topic.unlocked ? "Streak gate passed. Pick a new topic." : `${topic.remaining} streak day(s) to unlock.`}
        </p>
        <p className="mt-2 rounded-lg border border-border-color/80 bg-surface px-3 py-2 text-sm">
          Next action: {topic.actionPrompt}
        </p>
      </article>
    </div>
  );
}
