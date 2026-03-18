"use client";

import { useMemo } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { getDailyTrend, getTopicStats, getWeeklyPoints } from "@/lib/analytics";
import { indexedDBStorage } from "@/lib/indexeddb-storage";
import {
  calculateProblemScore,
  evaluateAchievements,
  formatDayKey,
  formatWeekKey,
  getBossBattlePoints,
  getCurrentLevel,
  getCurrentStreak,
  getQuestCompletionState,
  getQuestProgress,
} from "@/lib/scoring";
import {
  BossBattleResult,
  DashboardData,
  ProblemInput,
  QuestDayState,
  TrackerState,
  WeeklyBossBattle,
} from "@/lib/types";

type Store = TrackerState & {
  addProblem: (input: ProblemInput) => void;
  removeProblem: (id: string) => void;
  logBossBattle: (result: BossBattleResult, dateIso?: string) => void;
  setDarkMode: (enabled: boolean) => void;
  setLowMotivationMode: (enabled: boolean) => void;
  setWeeklyGoal: (points: number) => void;
  importState: (payload: TrackerState) => void;
  exportState: () => TrackerState;
};

const initialState: TrackerState = {
  problems: [],
  questDays: [],
  achievements: [],
  bossBattles: [],
  settings: {
    darkMode: false,
    lowMotivationMode: false,
    weeklyGoal: 250,
  },
};

function nextId() {
  return `p_${Date.now()}_${Math.round(Math.random() * 100000)}`;
}

function upsertQuestDay(questDays: QuestDayState[], nextDay: QuestDayState): QuestDayState[] {
  const filtered = questDays.filter((entry) => entry.dayKey !== nextDay.dayKey);
  return [...filtered, nextDay].sort((a, b) => a.dayKey.localeCompare(b.dayKey));
}

function buildQuestDay(params: {
  dayKey: string;
  dayIso: string;
  problems: TrackerState["problems"];
  previousBonus: number;
}): QuestDayState {
  const { dayKey, dayIso, problems, previousBonus } = params;
  const progress = getQuestProgress(problems, dayIso);
  const nextBonus = progress.bonusAwarded;

  return {
    dayKey,
    completionState: getQuestCompletionState(progress),
    revisionCount: progress.revisionCount,
    newCount: progress.newCount,
    timedCount: progress.timedCount,
    bonusAwarded: nextBonus,
    bonusDeltaAwarded: Math.max(0, nextBonus - previousBonus),
    updatedAt: new Date().toISOString(),
  };
}

function deriveQuestDaysFromProblems(problems: TrackerState["problems"]): QuestDayState[] {
  const dayKeys = Array.from(new Set(problems.map((entry) => formatDayKey(entry.date)))).sort();

  return dayKeys.map((dayKey) => {
    const progress = getQuestProgress(problems, `${dayKey}T00:00:00.000Z`);
    return {
      dayKey,
      completionState: getQuestCompletionState(progress),
      revisionCount: progress.revisionCount,
      newCount: progress.newCount,
      timedCount: progress.timedCount,
      bonusAwarded: progress.bonusAwarded,
      bonusDeltaAwarded: progress.bonusAwarded,
      updatedAt: new Date().toISOString(),
    };
  });
}

function getWeekStart(referenceIso: string): Date {
  const ref = new Date(referenceIso);
  const day = ref.getDay();
  const mondayOffset = day === 0 ? 6 : day - 1;
  const weekStart = new Date(ref);
  weekStart.setDate(ref.getDate() - mondayOffset);
  weekStart.setHours(0, 0, 0, 0);
  return weekStart;
}

function isInCurrentWeek(dateIso: string, referenceIso: string): boolean {
  const weekStart = getWeekStart(referenceIso);
  return new Date(dateIso).getTime() >= weekStart.getTime();
}

function getRecentWeekKeys(referenceIso: string, count: number): string[] {
  const keys: string[] = [];
  const base = new Date(referenceIso);

  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(base);
    date.setDate(base.getDate() - i * 7);
    keys.push(formatWeekKey(date.toISOString()));
  }

  return keys;
}

export const useTrackerStore = create<Store>()(
  persist(
    (set, get) => ({
      ...initialState,
      addProblem: (input) => {
        const current = get();
        const date = input.date ?? new Date().toISOString();
        const dayKey = formatDayKey(date);

        const scoreBreakdown = calculateProblemScore({
          input: { ...input, date },
          existingEntries: current.problems,
        });

        const problem = {
          ...input,
          id: nextId(),
          date,
          pointsAwarded: scoreBreakdown.finalPoints,
          scoreBreakdown,
        };

        const problems = [...current.problems, problem].sort(
          (a, b) => +new Date(a.date) - +new Date(b.date),
        );

        const previousQuest = current.questDays.find((entry) => entry.dayKey === dayKey);
        const questDay = buildQuestDay({
          dayKey,
          dayIso: date,
          problems,
          previousBonus: previousQuest?.bonusAwarded ?? 0,
        });
        const questDays = upsertQuestDay(current.questDays, questDay);

        const streakDays = getCurrentStreak(problems);
        const achievements = evaluateAchievements(problems, streakDays).map((achievement) => ({
          ...achievement,
          unlockedAt: new Date().toISOString(),
        }));

        set({ problems, questDays, achievements });
      },
      removeProblem: (id) => {
        const current = get();
        const removed = current.problems.find((entry) => entry.id === id);
        const problems = current.problems.filter((entry) => entry.id !== id);

        let questDays = current.questDays;
        if (removed) {
          const dayKey = formatDayKey(removed.date);
          const dayProblems = problems.filter((entry) => formatDayKey(entry.date) === dayKey);
          if (!dayProblems.length) {
            questDays = current.questDays.filter((entry) => entry.dayKey !== dayKey);
          } else {
            const priorBonus = current.questDays.find((entry) => entry.dayKey === dayKey)?.bonusAwarded ?? 0;
            const questDay = buildQuestDay({
              dayKey,
              dayIso: removed.date,
              problems,
              previousBonus: priorBonus,
            });
            questDays = upsertQuestDay(current.questDays, questDay);
          }
        }

        const streakDays = getCurrentStreak(problems);
        const achievements = evaluateAchievements(problems, streakDays);
        set({ problems, questDays, achievements });
      },
      logBossBattle: (result, dateIso) => {
        const date = dateIso ?? new Date().toISOString();
        const weekKey = formatWeekKey(date);
        const battle: WeeklyBossBattle = {
          weekKey,
          result,
          pointsAwarded: getBossBattlePoints(result),
          date,
        };
        set((state) => ({
          bossBattles: [...state.bossBattles.filter((entry) => entry.weekKey !== weekKey), battle],
        }));
      },
      setDarkMode: (enabled) =>
        set((state) => ({ settings: { ...state.settings, darkMode: enabled } })),
      setLowMotivationMode: (enabled) =>
        set((state) => ({ settings: { ...state.settings, lowMotivationMode: enabled } })),
      setWeeklyGoal: (points) =>
        set((state) => ({
          settings: {
            ...state.settings,
            weeklyGoal: Math.max(100, points),
          },
        })),
      importState: (payload) => {
        const seededProblems = payload.problems ?? [];
        const seededQuestDays = payload.questDays?.length
          ? payload.questDays
          : deriveQuestDaysFromProblems(seededProblems);

        set({
          problems: seededProblems,
          questDays: seededQuestDays,
          achievements: payload.achievements ?? [],
          bossBattles: payload.bossBattles ?? [],
          settings: payload.settings ?? initialState.settings,
        });
      },
      exportState: () => {
        const state = get();
        return {
          problems: state.problems,
          questDays: state.questDays,
          achievements: state.achievements,
          bossBattles: state.bossBattles,
          settings: state.settings,
        };
      },
    }),
    {
      name: "dsa-tracker-store-v1",
      storage: createJSONStorage(() => indexedDBStorage),
      partialize: (state) => ({
        problems: state.problems,
        questDays: state.questDays,
        achievements: state.achievements,
        bossBattles: state.bossBattles,
        settings: state.settings,
      }),
    },
  ),
);

export function selectDashboardData(
  problems: TrackerState["problems"],
  questDays: TrackerState["questDays"],
  bossBattles: TrackerState["bossBattles"],
  weeklyGoal: number,
): DashboardData {
  const nowIso = new Date().toISOString();
  const todayKey = formatDayKey(nowIso);
  const todayEntries = problems.filter((entry) => formatDayKey(entry.date) === todayKey);
  const todayQuest = questDays.find((entry) => entry.dayKey === todayKey);

  const totalQuestBonus = questDays.reduce((sum, day) => sum + day.bonusAwarded, 0);
  const totalBossBattlePoints = bossBattles.reduce((sum, battle) => sum + battle.pointsAwarded, 0);
  const cumulativePoints =
    problems.reduce((sum, entry) => sum + entry.pointsAwarded, 0) +
    totalQuestBonus +
    totalBossBattlePoints;
  const streakDays = getCurrentStreak(problems);
  const weeklyProblemPoints = getWeeklyPoints(problems, nowIso);
  const weeklyQuestBonus = questDays
    .filter((day) => isInCurrentWeek(day.dayKey, nowIso))
    .reduce((sum, day) => sum + day.bonusAwarded, 0);
  const weeklyBossBattlePoints = bossBattles
    .filter((battle) => isInCurrentWeek(battle.date, nowIso))
    .reduce((sum, battle) => sum + battle.pointsAwarded, 0);
  const weeklyPoints = weeklyProblemPoints + weeklyQuestBonus + weeklyBossBattlePoints;
  const weeklyProgressPct = Math.min(100, Number(((weeklyPoints / weeklyGoal) * 100).toFixed(1)));
  const currentWeekKey = formatWeekKey(nowIso);
  const currentWeekBossBattle = bossBattles.find((battle) => battle.weekKey === currentWeekKey);

  const last4WeekKeys = getRecentWeekKeys(nowIso, 4);
  const last4WeeksTrend = last4WeekKeys.map((weekKey) => ({
    weekKey,
    points: bossBattles.find((battle) => battle.weekKey === weekKey)?.pointsAwarded ?? 0,
  }));

  const quest = todayQuest ?? getQuestProgress(problems, nowIso);
  const currentLevel = getCurrentLevel(cumulativePoints);
  const solvedMediumCount = problems.filter((entry) => entry.solved && entry.difficulty === "medium").length;
  const hardRemaining = Math.max(0, 20 - solvedMediumCount);
  const topicRemaining = Math.max(0, 5 - streakDays);

  const dailyPointsMap = new Map<string, number>();
  for (const point of getDailyTrend(problems)) {
    dailyPointsMap.set(point.date, point.points);
  }
  for (const day of questDays) {
    dailyPointsMap.set(day.dayKey, (dailyPointsMap.get(day.dayKey) ?? 0) + day.bonusAwarded);
  }

  const yesterday = new Date(nowIso);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = yesterday.toISOString().slice(0, 10);
  const yesterdayPoints = dailyPointsMap.get(yesterdayKey) ?? 0;
  const todayTotal = dailyPointsMap.get(todayKey) ?? 0;

  const trend = getDailyTrend(problems).map((point) => {
    const bonus = questDays.find((entry) => entry.dayKey === point.date)?.bonusAwarded ?? 0;
    return { ...point, points: point.points + bonus };
  });

  return {
    todayPoints: todayTotal,
    todayQuestBonus: todayQuest?.bonusAwarded ?? 0,
    todayProblems: todayEntries.length,
    yesterdayPoints,
    leaderboardDelta: todayTotal - yesterdayPoints,
    streakDays,
    cumulativePoints,
    weeklyPoints,
    weeklyBossBattlePoints,
    weeklyGoal,
    weeklyProgressPct,
    weeklyProgressLabel: `${weeklyPoints}/${weeklyGoal} pts`,
    questProgressLabel: `${quest.revisionCount}/2 revision, ${quest.newCount}/2 new, ${quest.timedCount}/1 timed`,
    questCompletionState: (todayQuest?.completionState ?? getQuestCompletionState(quest)),
    currentLevel: {
      label: currentLevel.level.label,
      nextLevelAt: currentLevel.nextLevelAt,
    },
    unlocks: {
      hardProblems: {
        unlocked: solvedMediumCount >= 20,
        progressLabel: `${Math.min(solvedMediumCount, 20)}/20 medium solved`,
        progressPct: Math.min(100, Number(((solvedMediumCount / 20) * 100).toFixed(1))),
        remaining: hardRemaining,
        actionPrompt:
          solvedMediumCount >= 20
            ? "Unlocked: Attempt one hard array/graph problem today."
            : `Focus: Solve ${hardRemaining} more medium problem(s) to unlock hard mode.`,
      },
      topicByStreak: {
        unlocked: streakDays >= 5,
        progressLabel: `${Math.min(streakDays, 5)}/5 day streak`,
        progressPct: Math.min(100, Number(((streakDays / 5) * 100).toFixed(1))),
        remaining: topicRemaining,
        actionPrompt:
          streakDays >= 5
            ? "Unlocked: Start a new topic with 2 easy + 1 medium problems."
            : `Focus: Maintain streak for ${topicRemaining} more day(s) to unlock a new topic.`,
      },
    },
    bossBattleSummary: {
      currentWeekKey,
      currentWeekResult: currentWeekBossBattle?.result ?? "not-logged",
      currentWeekPoints: currentWeekBossBattle?.pointsAwarded ?? 0,
      contributionToGoalPct: Math.min(
        100,
        Number((((currentWeekBossBattle?.pointsAwarded ?? 0) / weeklyGoal) * 100).toFixed(1)),
      ),
      last4WeeksTrend,
    },
    recentQuestDays: [...questDays]
      .sort((a, b) => b.dayKey.localeCompare(a.dayKey))
      .slice(0, 7),
    dailyTrend: trend,
  };
}

export function useDashboard() {
  const problems = useTrackerStore((state) => state.problems);
  const questDays = useTrackerStore((state) => state.questDays);
  const bossBattles = useTrackerStore((state) => state.bossBattles);
  const weeklyGoal = useTrackerStore((state) => state.settings.weeklyGoal);

  return useMemo(
    () => selectDashboardData(problems, questDays, bossBattles, weeklyGoal),
    [problems, questDays, bossBattles, weeklyGoal],
  );
}

export function useTopicStats() {
  const problems = useTrackerStore((state) => state.problems);
  return useMemo(() => getTopicStats(problems), [problems]);
}
