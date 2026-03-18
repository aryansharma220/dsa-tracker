"use client";

import { HistoryTable } from "@/components/history-table";
import { useTrackerStore } from "@/store/use-tracker-store";

export default function HistoryPage() {
  const entries = useTrackerStore((state) => state.problems);

  return (
    <section className="sketch-page space-y-5">
      <header className="space-y-3">
        <div className="sketch-page-head">
          <h1 className="sketch-page-title text-3xl">History Wall</h1>
          <p className="sketch-page-subtitle">Filter and review your solved and failed attempts.</p>
        </div>
      </header>
      <div className="paper-board p-3 sm:p-4">
        <HistoryTable entries={entries} />
      </div>
    </section>
  );
}
