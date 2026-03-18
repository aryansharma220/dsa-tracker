"use client";

import { ProblemForm } from "@/components/problem-form";
import { useTrackerStore } from "@/store/use-tracker-store";

export default function AddEntryPage() {
  const entryCount = useTrackerStore((state) => state.problems.length);

  return (
    <section className="sketch-page space-y-5">
      <header className="space-y-3">
        <div className="sketch-page-head">
          <h1 className="sketch-page-title text-3xl">Quick Sketch &amp; Log</h1>
          <p className="sketch-page-subtitle">
            Fast log flow: fill details, save, and keep your streak alive.
          </p>
        </div>
      </header>

      {entryCount === 0 && (
        <article className="paper-board p-4 text-sm">
          <p className="font-medium">Guided first entry</p>
          <p className="mt-1 opacity-80">
            Start with one easy or medium problem you solved today. Keep hint usage honest for accurate scoring.
          </p>
        </article>
      )}

      <div className="paper-board p-3 sm:p-4">
        <ProblemForm />
      </div>
    </section>
  );
}
