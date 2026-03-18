export type Difficulty = "easy" | "medium" | "hard";

export type ProblemMode = "new" | "revision";

export type BossBattleResult = "attempted" | "solved1" | "solved2" | "solvedAll";

export type ProblemEntry = {
  id: string;
  title: string;
  topic: string;
  difficulty: Difficulty;
  timeTakenMinutes: number;
  usedHint: boolean;
  firstAttemptSuccess: boolean;
  optimalSolution: boolean;
  lookedAtFullSolution: boolean;
  solved: boolean;
  timed: boolean;
  mode: ProblemMode;
  date: string;
  pointsAwarded: number;
  scoreBreakdown: ScoreBreakdown;
};

export type ScoreBreakdown = {
  basePoints: number;
  qualityBonus: number;
  penalty: number;
  speedBonus: number;
  duplicateAdjusted: boolean;
  revisionHalfCredit: boolean;
  capAdjusted: boolean;
  preMultiplierPoints: number;
  streakMultiplier: number;
  finalPoints: number;
};

export type DailyQuestProgress = {
  revisionCount: number;
  newCount: number;
  timedCount: number;
  bonusAwarded: number;
};

export type QuestCompletionState = "none" | "partial" | "complete";

export type QuestDayState = DailyQuestProgress & {
  dayKey: string;
  completionState: QuestCompletionState;
  bonusDeltaAwarded: number;
  updatedAt: string;
};

export type Achievement = {
  key: string;
  label: string;
  description: string;
  points: number;
  unlockedAt?: string;
};

export type Level = {
  id: number;
  label: string;
  minPoints: number;
  maxPoints?: number;
};

export type AppSettings = {
  darkMode: boolean;
  lowMotivationMode: boolean;
  weeklyGoal: number;
};

export type WeeklyBossBattle = {
  weekKey: string;
  result: BossBattleResult;
  pointsAwarded: number;
  date: string;
};

export type TrackerState = {
  problems: ProblemEntry[];
  questDays: QuestDayState[];
  achievements: Achievement[];
  bossBattles: WeeklyBossBattle[];
  settings: AppSettings;
};

export type ProblemInput = Omit<
  ProblemEntry,
  "id" | "date" | "pointsAwarded" | "scoreBreakdown"
> & {
  date?: string;
};

export type TrendPoint = {
  date: string;
  points: number;
};

export type TopicPoint = {
  topic: string;
  count: number;
  avgTime: number;
};

export type WeeklyBossBattleTrendPoint = {
  weekKey: string;
  points: number;
};

export type DashboardData = {
  todayPoints: number;
  todayQuestBonus: number;
  todayProblems: number;
  yesterdayPoints: number;
  leaderboardDelta: number;
  streakDays: number;
  cumulativePoints: number;
  weeklyPoints: number;
  weeklyBossBattlePoints: number;
  weeklyGoal: number;
  weeklyProgressPct: number;
  weeklyProgressLabel: string;
  questProgressLabel: string;
  questCompletionState: QuestCompletionState;
  currentLevel: {
    label: string;
    nextLevelAt: string;
  };
  unlocks: {
    hardProblems: {
      unlocked: boolean;
      progressLabel: string;
      progressPct: number;
      remaining: number;
      actionPrompt: string;
    };
    topicByStreak: {
      unlocked: boolean;
      progressLabel: string;
      progressPct: number;
      remaining: number;
      actionPrompt: string;
    };
  };
  bossBattleSummary: {
    currentWeekKey: string;
    currentWeekResult: BossBattleResult | "not-logged";
    currentWeekPoints: number;
    contributionToGoalPct: number;
    last4WeeksTrend: WeeklyBossBattleTrendPoint[];
  };
  recentQuestDays: QuestDayState[];
  dailyTrend: TrendPoint[];
};
