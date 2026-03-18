import {
  Achievement,
  BossBattleResult,
  DailyQuestProgress,
  Difficulty,
  Level,
  ProblemEntry,
  ProblemInput,
  QuestCompletionState,
  ScoreBreakdown,
} from "@/lib/types";

const BASE_POINTS: Record<Difficulty, number> = {
  easy: 5,
  medium: 10,
  hard: 20,
};

const LEVELS: Level[] = [
  { id: 1, label: "Beginner", minPoints: 0, maxPoints: 99 },
  { id: 2, label: "Apprentice", minPoints: 100, maxPoints: 299 },
  { id: 3, label: "Solver", minPoints: 300, maxPoints: 599 },
  { id: 4, label: "Advanced", minPoints: 600, maxPoints: 999 },
  { id: 5, label: "Interview Ready", minPoints: 1000 },
];

export const ACHIEVEMENT_CATALOG: Achievement[] = [
  {
    key: "no-hint-hero",
    label: "No Hint Hero",
    description: "Solve 5 problems without hints",
    points: 25,
  },
  {
    key: "consistency-king",
    label: "Consistency King",
    description: "Maintain a 7-day streak",
    points: 50,
  },
  {
    key: "speed-demon",
    label: "Speed Demon",
    description: "Solve 3 timed problems under 15 minutes",
    points: 20,
  },
  {
    key: "comeback",
    label: "Comeback",
    description: "Solve a problem after a previous failed attempt",
    points: 15,
  },
  {
    key: "hard-week",
    label: "Hard Week",
    description: "Solve 2 hard problems in a week",
    points: 50,
  },
];

export function formatDayKey(dateIso: string): string {
  return new Date(dateIso).toISOString().slice(0, 10);
}

function isConsecutiveDay(previous: string, current: string): boolean {
  const previousDate = new Date(previous);
  const currentDate = new Date(current);
  const diffMs = currentDate.getTime() - previousDate.getTime();
  return diffMs === 24 * 60 * 60 * 1000;
}

export function getCurrentStreak(entries: ProblemEntry[]): number {
  if (!entries.length) {
    return 0;
  }

  const uniqueDays = Array.from(
    new Set(entries.filter((entry) => entry.solved).map((entry) => formatDayKey(entry.date))),
  ).sort();

  if (!uniqueDays.length) {
    return 0;
  }

  let streak = 1;
  for (let i = uniqueDays.length - 1; i > 0; i -= 1) {
    if (isConsecutiveDay(uniqueDays[i - 1], uniqueDays[i])) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
}

export function getStreakMultiplier(streakDays: number): number {
  if (streakDays >= 14) {
    return 2;
  }
  if (streakDays >= 7) {
    return 1.5;
  }
  if (streakDays >= 3) {
    return 1.2;
  }
  return 1;
}

function getSpeedBonus(minutes: number): number {
  if (minutes < 15) {
    return 5;
  }
  if (minutes <= 30) {
    return 3;
  }
  return 0;
}

function normalizeTopic(topic: string): string {
  return topic
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeTitleForDuplicate(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\bleetcode\b|\blc\b|\bproblem\b/g, " ")
    .replace(/#\d+/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function titleTokens(title: string): string[] {
  return normalizeTitleForDuplicate(title)
    .split(" ")
    .filter((token) => token.length > 2);
}

function tokenSimilarity(a: string[], b: string[]): number {
  if (!a.length || !b.length) {
    return 0;
  }

  const setA = new Set(a);
  const setB = new Set(b);
  const intersection = [...setA].filter((token) => setB.has(token)).length;
  const union = new Set([...setA, ...setB]).size;

  return union === 0 ? 0 : intersection / union;
}

function isLikelyDuplicateTitle(aTitle: string, bTitle: string): boolean {
  const a = normalizeTitleForDuplicate(aTitle);
  const b = normalizeTitleForDuplicate(bTitle);

  if (!a || !b) {
    return false;
  }

  if (a === b) {
    return true;
  }

  if ((a.includes(b) || b.includes(a)) && Math.min(a.length, b.length) >= 6) {
    return true;
  }

  const similarity = tokenSimilarity(titleTokens(a), titleTokens(b));
  return similarity >= 0.8;
}

function isLikelyDuplicateEntry(a: Pick<ProblemInput, "title" | "topic">, b: Pick<ProblemInput, "title" | "topic">): boolean {
  const titleMatch = isLikelyDuplicateTitle(a.title, b.title);
  if (!titleMatch) {
    return false;
  }

  const topicA = normalizeTopic(a.topic);
  const topicB = normalizeTopic(b.topic);
  if (!topicA || !topicB) {
    return true;
  }

  return topicA === topicB || titleMatch;
}

function daysBetween(oldDateIso: string, newDateIso: string): number {
  const oldDate = new Date(formatDayKey(oldDateIso));
  const newDate = new Date(formatDayKey(newDateIso));
  return Math.floor((newDate.getTime() - oldDate.getTime()) / (24 * 60 * 60 * 1000));
}

export function calculateProblemScore(params: {
  input: ProblemInput;
  existingEntries: ProblemEntry[];
}): ScoreBreakdown {
  const { input, existingEntries } = params;
  const date = input.date ?? new Date().toISOString();

  const basePoints = BASE_POINTS[input.difficulty];

  let qualityBonus = 0;
  if (!input.usedHint) {
    qualityBonus += 5;
  }
  if (input.firstAttemptSuccess) {
    qualityBonus += 5;
  }
  if (input.optimalSolution) {
    qualityBonus += 5;
  }

  let penalty = 0;
  if (input.usedHint) {
    penalty -= 3;
  }
  if (input.lookedAtFullSolution) {
    penalty -= 5;
  }
  if (!input.solved) {
    penalty -= 5;
  }

  const speedBonus = getSpeedBonus(input.timeTakenMinutes);
  const preMultiplierPoints = basePoints + qualityBonus + penalty + speedBonus;

  const sameDayEntries = existingEntries.filter(
    (entry) => formatDayKey(entry.date) === formatDayKey(date),
  );

  const fullCreditCapReached = sameDayEntries.length >= 10;

  const priorEntry = existingEntries
    .filter((entry) => isLikelyDuplicateEntry(entry, input))
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))[0];

  let duplicateAdjusted = false;
  let revisionHalfCredit = false;
  let pointsBeforeStreak = preMultiplierPoints;

  if (priorEntry) {
    const gapDays = daysBetween(priorEntry.date, date);
    if (gapDays < 7) {
      duplicateAdjusted = true;
      pointsBeforeStreak = 0;
    } else {
      revisionHalfCredit = true;
      pointsBeforeStreak = Math.round(pointsBeforeStreak * 0.5);
    }
  }

  if (fullCreditCapReached) {
    pointsBeforeStreak = Math.round(pointsBeforeStreak * 0.5);
  }

  const streakDays = getCurrentStreak(existingEntries);
  const streakMultiplier = getStreakMultiplier(streakDays);
  const finalPoints = Math.max(0, Math.round(pointsBeforeStreak * streakMultiplier));

  return {
    basePoints,
    qualityBonus,
    penalty,
    speedBonus,
    duplicateAdjusted,
    revisionHalfCredit,
    capAdjusted: fullCreditCapReached,
    preMultiplierPoints: pointsBeforeStreak,
    streakMultiplier,
    finalPoints,
  };
}

export function getQuestProgress(entries: ProblemEntry[], dayIso: string): DailyQuestProgress {
  const dayEntries = entries.filter((entry) => formatDayKey(entry.date) === formatDayKey(dayIso));

  const revisionCount = dayEntries.filter((entry) => entry.mode === "revision").length;
  const newCount = dayEntries.filter((entry) => entry.mode === "new").length;
  const timedCount = dayEntries.filter((entry) => entry.timed).length;

  let bonusAwarded = 0;
  const completeCount =
    Number(revisionCount >= 2) + Number(newCount >= 2) + Number(timedCount >= 1);

  if (completeCount === 3) {
    bonusAwarded = 20;
  } else if (completeCount >= 2) {
    bonusAwarded = 10;
  }

  return { revisionCount, newCount, timedCount, bonusAwarded };
}

export function getQuestCompletionState(progress: DailyQuestProgress): QuestCompletionState {
  if (progress.bonusAwarded >= 20) {
    return "complete";
  }
  if (progress.bonusAwarded > 0) {
    return "partial";
  }
  return "none";
}

export function getBossBattlePoints(result: BossBattleResult): number {
  if (result === "attempted") {
    return 10;
  }
  if (result === "solved1") {
    return 20;
  }
  if (result === "solved2") {
    return 50;
  }
  return 100;
}

export function getCurrentLevel(cumulativePoints: number): {
  level: Level;
  nextLevelAt: string;
} {
  const level =
    LEVELS.find((entry) => cumulativePoints >= entry.minPoints && (entry.maxPoints == null || cumulativePoints <= entry.maxPoints)) ??
    LEVELS[0];

  const next = LEVELS.find((entry) => entry.minPoints > cumulativePoints);

  return {
    level,
    nextLevelAt: next ? `${next.minPoints} points` : "Max level reached",
  };
}

export function formatWeekKey(dateIso: string): string {
  const date = new Date(dateIso);
  const firstDay = new Date(date.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((date.getTime() - firstDay.getTime()) / (24 * 60 * 60 * 1000)) + 1;
  const weekNumber = Math.ceil(dayOfYear / 7);
  return `${date.getFullYear()}-W${weekNumber}`;
}

export function evaluateAchievements(entries: ProblemEntry[], streakDays: number): Achievement[] {
  const unlocked: Achievement[] = [];

  const noHintCount = entries.filter((entry) => entry.solved && !entry.usedHint).length;
  if (noHintCount >= 5) {
    unlocked.push({ ...ACHIEVEMENT_CATALOG[0] });
  }

  if (streakDays >= 7) {
    unlocked.push({ ...ACHIEVEMENT_CATALOG[1] });
  }

  const fastTimedCount = entries.filter(
    (entry) => entry.timed && entry.solved && entry.timeTakenMinutes < 15,
  ).length;
  if (fastTimedCount >= 3) {
    unlocked.push({ ...ACHIEVEMENT_CATALOG[2] });
  }

  const grouped = new Map<string, ProblemEntry[]>();
  for (const entry of entries) {
    const key = `${normalizeTitleForDuplicate(entry.title)}::${normalizeTopic(entry.topic)}`;
    const bucket = grouped.get(key) ?? [];
    bucket.push(entry);
    grouped.set(key, bucket);
  }

  const hasComeback = Array.from(grouped.values()).some((problemEntries) => {
    const sorted = [...problemEntries].sort((a, b) => +new Date(a.date) - +new Date(b.date));
    return sorted.some((entry, idx) => idx > 0 && sorted[idx - 1].solved === false && entry.solved);
  });
  if (hasComeback) {
    unlocked.push({ ...ACHIEVEMENT_CATALOG[3] });
  }

  const hardByWeek = new Map<string, number>();
  for (const entry of entries.filter((item) => item.difficulty === "hard" && item.solved)) {
    const key = formatWeekKey(entry.date);
    hardByWeek.set(key, (hardByWeek.get(key) ?? 0) + 1);
  }
  if (Array.from(hardByWeek.values()).some((count) => count >= 2)) {
    unlocked.push({ ...ACHIEVEMENT_CATALOG[4] });
  }

  return unlocked;
}
