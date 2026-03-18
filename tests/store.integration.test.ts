// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProblemInput, TrackerState } from "../lib/types";
import { useTrackerStore, selectDashboardData } from "../store/use-tracker-store";

const emptyState: TrackerState = {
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

function input(overrides: Partial<ProblemInput> = {}): ProblemInput {
  return {
    title: "P",
    topic: "Arrays",
    difficulty: "easy",
    timeTakenMinutes: 40,
    usedHint: true,
    firstAttemptSuccess: false,
    optimalSolution: false,
    lookedAtFullSolution: false,
    solved: true,
    timed: false,
    mode: "new",
    ...overrides,
  };
}

describe("store integration", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-18T10:00:00.000Z"));

    localStorage.clear();
    useTrackerStore.getState().importState(emptyState);
  });

  it("applies quest bonus delta and rolls into dashboard today total", () => {
    const add = useTrackerStore.getState().addProblem;

    add(input({ title: "R1", mode: "revision", timed: false }));
    add(input({ title: "R2", mode: "revision", timed: false }));
    add(input({ title: "N1", mode: "new", timed: false }));
    add(input({ title: "N2", mode: "new", timed: false }));

    let state = useTrackerStore.getState();
    let todayQuest = state.questDays.find((day) => day.dayKey === "2026-03-18");
    expect(todayQuest?.bonusAwarded).toBe(10);

    add(input({ title: "T1", mode: "new", timed: true }));

    state = useTrackerStore.getState();
    todayQuest = state.questDays.find((day) => day.dayKey === "2026-03-18");

    expect(todayQuest?.bonusAwarded).toBe(20);
    expect(todayQuest?.bonusDeltaAwarded).toBe(10);

    const baseProblemPoints = state.problems.reduce((sum, p) => sum + p.pointsAwarded, 0);
    const dashboard = selectDashboardData(
      state.problems,
      state.questDays,
      state.bossBattles,
      state.settings.weeklyGoal,
    );

    expect(dashboard.todayPoints).toBe(baseProblemPoints + 20);
  });

  it("includes boss battle points in weekly totals and contribution", () => {
    const store = useTrackerStore.getState();
    store.logBossBattle("solved2", "2026-03-18T10:00:00.000Z");

    const state = useTrackerStore.getState();
    const dashboard = selectDashboardData(
      state.problems,
      state.questDays,
      state.bossBattles,
      state.settings.weeklyGoal,
    );

    expect(dashboard.weeklyBossBattlePoints).toBe(50);
    expect(dashboard.bossBattleSummary.currentWeekResult).toBe("solved2");
    expect(dashboard.bossBattleSummary.currentWeekPoints).toBe(50);
    expect(dashboard.bossBattleSummary.contributionToGoalPct).toBe(20);
  });
});
