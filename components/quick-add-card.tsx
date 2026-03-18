"use client";

import { useState } from "react";
import { Difficulty, ProblemInput, ProblemMode } from "@/lib/types";
import { useTrackerStore } from "@/store/use-tracker-store";

type Preset = {
  label: string;
  difficulty: Difficulty;
  mode: ProblemMode;
  timed: boolean;
};

const PRESETS: Preset[] = [
  { label: "Quick Easy", difficulty: "easy", mode: "new", timed: false },
  { label: "Medium Focus", difficulty: "medium", mode: "new", timed: false },
  { label: "Timed Medium", difficulty: "medium", mode: "new", timed: true },
  { label: "Revision Easy", difficulty: "easy", mode: "revision", timed: false },
];

export function QuickAddCard() {
  const addProblem = useTrackerStore((state) => state.addProblem);
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");

  function applyPreset(preset: Preset) {
    const safeTitle = title.trim() || `${preset.label} Drill`;
    const safeTopic = topic.trim() || "General Practice";

    const payload: ProblemInput = {
      title: safeTitle,
      topic: safeTopic,
      difficulty: preset.difficulty,
      timeTakenMinutes: preset.timed ? 25 : 18,
      usedHint: false,
      firstAttemptSuccess: true,
      optimalSolution: false,
      lookedAtFullSolution: false,
      solved: true,
      timed: preset.timed,
      mode: preset.mode,
    };

    addProblem(payload);
    setMessage(`${preset.label} logged.`);
  }

  return (
    <article className="card space-y-3 p-4">
      <h2 className="text-lg font-semibold">Quick Add</h2>
      <p className="text-sm opacity-80">One-click logging for daily consistency.</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span>Title (optional)</span>
          <input
            className="input"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Two Sum"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span>Topic (optional)</span>
          <input
            className="input"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            placeholder="Arrays"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => applyPreset(preset)}
            className="btn-gloss px-3 py-1.5 text-sm"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <p className="text-sm opacity-75">{message}</p>
    </article>
  );
}
