"use client";

import { useState } from "react";
import { ProblemInput } from "@/lib/types";
import { useTrackerStore } from "@/store/use-tracker-store";

const initialForm: Omit<ProblemInput, "date"> = {
  title: "",
  topic: "",
  difficulty: "easy",
  timeTakenMinutes: 20,
  usedHint: false,
  firstAttemptSuccess: true,
  optimalSolution: false,
  lookedAtFullSolution: false,
  solved: true,
  timed: false,
  mode: "new",
};

export function ProblemForm() {
  const addProblem = useTrackerStore((state) => state.addProblem);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.title.trim() || !form.topic.trim()) {
      setMessage("Title and topic are required.");
      return;
    }

    addProblem({ ...form });
    setForm(initialForm);
    setMessage("Entry saved and scored.");
  }

  return (
    <form onSubmit={onSubmit} className="card grid gap-4 p-4 md:grid-cols-2">
      <label className="space-y-1 text-sm">
        <span>Problem title</span>
        <input
          className="input"
          value={form.title}
          onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          placeholder="Two Sum"
        />
      </label>

      <label className="space-y-1 text-sm">
        <span>Topic</span>
        <input
          className="input"
          value={form.topic}
          onChange={(event) => setForm((prev) => ({ ...prev, topic: event.target.value }))}
          placeholder="Hash Map"
        />
      </label>

      <label className="space-y-1 text-sm">
        <span>Difficulty</span>
        <select
          className="input"
          value={form.difficulty}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, difficulty: event.target.value as ProblemInput["difficulty"] }))
          }
        >
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </label>

      <label className="space-y-1 text-sm">
        <span>Time (minutes)</span>
        <input
          className="input"
          type="number"
          min={1}
          value={form.timeTakenMinutes}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, timeTakenMinutes: Number(event.target.value || 0) }))
          }
        />
      </label>

      <label className="space-y-1 text-sm">
        <span>Entry mode</span>
        <select
          className="input"
          value={form.mode}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, mode: event.target.value as ProblemInput["mode"] }))
          }
        >
          <option value="new">New</option>
          <option value="revision">Revision</option>
        </select>
      </label>

      <label className="space-y-1 text-sm">
        <span>Outcome</span>
        <select
          className="input"
          value={String(form.solved)}
          onChange={(event) => setForm((prev) => ({ ...prev, solved: event.target.value === "true" }))}
        >
          <option value="true">Solved</option>
          <option value="false">Not solved</option>
        </select>
      </label>

      <div className="grid gap-2 md:col-span-2 md:grid-cols-2 lg:grid-cols-4">
        <label className="flex items-center gap-2 rounded-lg border border-border-color p-3 text-sm">
          <input
            type="checkbox"
            checked={form.usedHint}
            onChange={(event) => setForm((prev) => ({ ...prev, usedHint: event.target.checked }))}
          />
          Used hint
        </label>

        <label className="flex items-center gap-2 rounded-lg border border-border-color p-3 text-sm">
          <input
            type="checkbox"
            checked={form.firstAttemptSuccess}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, firstAttemptSuccess: event.target.checked }))
            }
          />
          First attempt success
        </label>

        <label className="flex items-center gap-2 rounded-lg border border-border-color p-3 text-sm">
          <input
            type="checkbox"
            checked={form.optimalSolution}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, optimalSolution: event.target.checked }))
            }
          />
          Optimal solution
        </label>

        <label className="flex items-center gap-2 rounded-lg border border-border-color p-3 text-sm">
          <input
            type="checkbox"
            checked={form.lookedAtFullSolution}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, lookedAtFullSolution: event.target.checked }))
            }
          />
          Looked at full solution
        </label>

        <label className="flex items-center gap-2 rounded-lg border border-border-color p-3 text-sm">
          <input
            type="checkbox"
            checked={form.timed}
            onChange={(event) => setForm((prev) => ({ ...prev, timed: event.target.checked }))}
          />
          Timed problem
        </label>
      </div>

      <div className="md:col-span-2 flex items-center justify-between gap-3">
        <button
          type="submit"
          className="btn-gloss px-4 py-2 text-sm font-medium"
        >
          Save Entry
        </button>
        <p className="text-sm opacity-80">{message}</p>
      </div>
    </form>
  );
}
