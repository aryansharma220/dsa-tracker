"use client";

import { useMemo, useState } from "react";
import { ProblemEntry } from "@/lib/types";
import { useTrackerStore } from "@/store/use-tracker-store";

type Props = {
  entries: ProblemEntry[];
};

export function HistoryTable({ entries }: Props) {
  const removeProblem = useTrackerStore((state) => state.removeProblem);
  const [difficulty, setDifficulty] = useState("all");
  const [topic, setTopic] = useState("all");

  const topics = useMemo(() => Array.from(new Set(entries.map((entry) => entry.topic))).sort(), [entries]);

  const filtered = useMemo(
    () =>
      entries
        .filter((entry) => difficulty === "all" || entry.difficulty === difficulty)
        .filter((entry) => topic === "all" || entry.topic === topic)
        .sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    [difficulty, topic, entries],
  );

  return (
    <section className="card p-4">
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span>Difficulty filter</span>
          <select className="input" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
            <option value="all">All</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span>Topic filter</span>
          <select className="input" value={topic} onChange={(event) => setTopic(event.target.value)}>
            <option value="all">All</option>
            {topics.map((entryTopic) => (
              <option key={entryTopic} value={entryTopic}>
                {entryTopic}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-color">
              <th className="py-2 pr-2">Date</th>
              <th className="py-2 pr-2">Title</th>
              <th className="py-2 pr-2">Topic</th>
              <th className="py-2 pr-2">Difficulty</th>
              <th className="py-2 pr-2">Time</th>
              <th className="py-2 pr-2">Points</th>
              <th className="py-2 pr-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((entry) => (
              <tr key={entry.id} className="border-b border-border-color/70">
                <td className="py-2 pr-2">{new Date(entry.date).toLocaleDateString()}</td>
                <td className="py-2 pr-2">{entry.title}</td>
                <td className="py-2 pr-2">{entry.topic}</td>
                <td className="py-2 pr-2 capitalize">{entry.difficulty}</td>
                <td className="py-2 pr-2">{entry.timeTakenMinutes} min</td>
                <td className="py-2 pr-2">{entry.pointsAwarded}</td>
                <td className="py-2 pr-2">
                  <button
                    type="button"
                    onClick={() => removeProblem(entry.id)}
                    className="rounded px-2 py-1 text-xs text-danger hover:bg-danger/10"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!filtered.length && (
              <tr>
                <td className="py-6 text-center opacity-70" colSpan={7}>
                  No entries match the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
