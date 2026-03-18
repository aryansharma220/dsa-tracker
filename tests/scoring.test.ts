import { describe, expect, it } from "vitest";
import {
  calculateProblemScore,
  formatWeekKey,
  getBossBattlePoints,
  getQuestCompletionState,
  getQuestProgress,
  normalizeTitleForDuplicate,
} from "../lib/scoring";
import { ProblemEntry, ProblemInput } from "../lib/types";

function buildInput(overrides: Partial<ProblemInput> = {}): ProblemInput {
  return {
    title: "Two Sum",
    topic: "Hash Map",
    difficulty: "medium",
    timeTakenMinutes: 12,
    usedHint: false,
    firstAttemptSuccess: true,
    optimalSolution: true,
    lookedAtFullSolution: false,
    solved: true,
    timed: true,
    mode: "new",
    ...overrides,
  };
}

function toEntry(input: ProblemInput, date: string, pointsAwarded = 10): ProblemEntry {
  return {
    ...input,
    id: `id-${Math.random()}`,
    date,
    pointsAwarded,
    scoreBreakdown: {
      basePoints: 10,
      qualityBonus: 0,
      penalty: 0,
      speedBonus: 0,
      duplicateAdjusted: false,
      revisionHalfCredit: false,
      capAdjusted: false,
      preMultiplierPoints: pointsAwarded,
      streakMultiplier: 1,
      finalPoints: pointsAwarded,
    },
  };
}

describe("calculateProblemScore", () => {
  it("applies quality and speed bonuses on a clean solve", () => {
    const score = calculateProblemScore({
      input: buildInput(),
      existingEntries: [],
    });

    expect(score.basePoints).toBe(10);
    expect(score.qualityBonus).toBe(15);
    expect(score.speedBonus).toBe(5);
    expect(score.finalPoints).toBe(30);
  });

  it("blocks duplicate problem within 7 days", () => {
    const first = toEntry(buildInput(), "2026-03-10T08:00:00.000Z", 30);
    const score = calculateProblemScore({
      input: buildInput({ date: "2026-03-12T08:00:00.000Z" }),
      existingEntries: [first],
    });

    expect(score.duplicateAdjusted).toBe(true);
    expect(score.finalPoints).toBe(0);
  });

  it("applies revision half credit after 7+ days", () => {
    const first = toEntry(buildInput(), "2026-03-01T08:00:00.000Z", 30);
    const score = calculateProblemScore({
      input: buildInput({ date: "2026-03-10T08:00:00.000Z" }),
      existingEntries: [first],
    });

    expect(score.revisionHalfCredit).toBe(true);
    expect(score.finalPoints).toBe(15);
  });

  it("detects duplicates with normalized punctuation and leetcode tags", () => {
    const first = toEntry(
      buildInput({ title: "LeetCode #1: Two-Sum", topic: "Array / Hash" }),
      "2026-03-10T08:00:00.000Z",
      30,
    );

    const score = calculateProblemScore({
      input: buildInput({
        title: "two sum",
        topic: "array hash",
        date: "2026-03-11T08:00:00.000Z",
      }),
      existingEntries: [first],
    });

    expect(score.duplicateAdjusted).toBe(true);
    expect(score.finalPoints).toBe(0);
  });
});

describe("quest helpers", () => {
  it("marks quest as complete for 2 revision + 2 new + 1 timed", () => {
    const day = "2026-03-18T08:00:00.000Z";
    const entries: ProblemEntry[] = [
      toEntry(buildInput({ mode: "revision", timed: false }), day),
      toEntry(buildInput({ mode: "revision", timed: false, title: "A" }), day),
      toEntry(buildInput({ mode: "new", timed: false, title: "B" }), day),
      toEntry(buildInput({ mode: "new", timed: false, title: "C" }), day),
      toEntry(buildInput({ mode: "new", timed: true, title: "D" }), day),
    ];

    const progress = getQuestProgress(entries, day);
    expect(progress.bonusAwarded).toBe(20);
    expect(getQuestCompletionState(progress)).toBe("complete");
  });

  it("returns partial state for two completed quest conditions", () => {
    const day = "2026-03-18T08:00:00.000Z";
    const entries: ProblemEntry[] = [
      toEntry(buildInput({ mode: "revision", timed: false }), day),
      toEntry(buildInput({ mode: "revision", timed: false, title: "R2" }), day),
      toEntry(buildInput({ mode: "new", timed: true, title: "N1" }), day),
    ];

    const progress = getQuestProgress(entries, day);
    expect(progress.bonusAwarded).toBe(10);
    expect(getQuestCompletionState(progress)).toBe("partial");
  });
});

describe("weekly helpers", () => {
  it("formats week key and boss battle points", () => {
    expect(formatWeekKey("2026-03-18T08:00:00.000Z")).toMatch(/2026-W\d+/);
    expect(getBossBattlePoints("attempted")).toBe(10);
    expect(getBossBattlePoints("solved2")).toBe(50);
    expect(getBossBattlePoints("solvedAll")).toBe(100);
  });
});

describe("normalization helpers", () => {
  it("normalizes title variants to same key", () => {
    expect(normalizeTitleForDuplicate("LeetCode #1: Two-Sum")).toBe("two sum");
    expect(normalizeTitleForDuplicate("two sum")).toBe("two sum");
  });
});
