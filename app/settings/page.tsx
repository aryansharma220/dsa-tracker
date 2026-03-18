"use client";

import { useRef, useState } from "react";
import { formatWeekKey, getBossBattlePoints } from "@/lib/scoring";
import { useTrackerStore } from "@/store/use-tracker-store";
import { BossBattleResult, TrackerState } from "@/lib/types";

export default function SettingsPage() {
  const settings = useTrackerStore((state) => state.settings);
  const achievements = useTrackerStore((state) => state.achievements);
  const bossBattles = useTrackerStore((state) => state.bossBattles);
  const setDarkMode = useTrackerStore((state) => state.setDarkMode);
  const setLowMotivationMode = useTrackerStore((state) => state.setLowMotivationMode);
  const setWeeklyGoal = useTrackerStore((state) => state.setWeeklyGoal);
  const logBossBattle = useTrackerStore((state) => state.logBossBattle);
  const exportState = useTrackerStore((state) => state.exportState);
  const importState = useTrackerStore((state) => state.importState);
  const [status, setStatus] = useState("");
  const [bossBattleResult, setBossBattleResult] = useState<BossBattleResult>("attempted");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const currentWeekKey = formatWeekKey(new Date().toISOString());
  const thisWeekBossBattle = bossBattles.find((entry) => entry.weekKey === currentWeekKey);

  function onExport() {
    const payload = exportState();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dsa-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Backup exported.");
  }

  function onImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as TrackerState;
        importState(parsed);
        setStatus("Backup imported.");
      } catch {
        setStatus("Invalid backup file.");
      }
    };
    reader.readAsText(file);
  }

  function onLogBossBattle() {
    logBossBattle(bossBattleResult);
    setStatus(`Boss battle logged for ${currentWeekKey}: +${getBossBattlePoints(bossBattleResult)} points.`);
  }

  return (
    <section className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm opacity-80">Theme, motivation mode, goals, and backups.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <article className="card space-y-3 p-4">
          <h2 className="text-lg font-semibold">Preferences</h2>
          <label className="flex items-center justify-between gap-3 rounded-lg border border-border-color p-3 text-sm">
            <span>Dark mode</span>
            <input
              type="checkbox"
              checked={settings.darkMode}
              onChange={(event) => setDarkMode(event.target.checked)}
            />
          </label>
          <label className="flex items-center justify-between gap-3 rounded-lg border border-border-color p-3 text-sm">
            <span>Low motivation mode</span>
            <input
              type="checkbox"
              checked={settings.lowMotivationMode}
              onChange={(event) => setLowMotivationMode(event.target.checked)}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span>Weekly goal points</span>
            <input
              className="input"
              type="number"
              min={100}
              value={settings.weeklyGoal}
              onChange={(event) => setWeeklyGoal(Number(event.target.value || 100))}
            />
          </label>
        </article>

        <article className="card space-y-3 p-4">
          <h2 className="text-lg font-semibold">Data Management</h2>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExport}
              className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-strong"
            >
              Export Backup
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-full border border-border-color px-4 py-2 text-sm"
            >
              Import Backup
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="application/json"
              className="hidden"
              aria-label="Import DSA tracker backup"
              title="Import DSA tracker backup"
              onChange={onImport}
            />
          </div>
          <p className="text-sm opacity-75">{status}</p>
          <p className="text-sm">Achievements unlocked: {achievements.length}</p>
          <p className="text-sm">Boss battles logged: {bossBattles.length}</p>
        </article>

        <article className="card space-y-3 p-4 lg:col-span-2">
          <h2 className="text-lg font-semibold">Weekly Boss Battle</h2>
          <p className="text-sm opacity-80">
            One boss battle score is stored per week. Saving again in the same week replaces it.
          </p>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <label className="space-y-1 text-sm">
              <span>Result ({currentWeekKey})</span>
              <select
                className="input"
                value={bossBattleResult}
                onChange={(event) => setBossBattleResult(event.target.value as BossBattleResult)}
              >
                <option value="attempted">Attempted (+10)</option>
                <option value="solved1">Solved 1 (+20)</option>
                <option value="solved2">Solved 2 (+50)</option>
                <option value="solvedAll">Solved all (+100)</option>
              </select>
            </label>
            <button
              type="button"
              onClick={onLogBossBattle}
              className="self-end rounded-full bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-strong"
            >
              Save Boss Battle
            </button>
          </div>
          <p className="text-sm">
            Current week: {thisWeekBossBattle ? `${thisWeekBossBattle.result} (+${thisWeekBossBattle.pointsAwarded})` : "Not logged yet"}
          </p>
        </article>
      </div>
    </section>
  );
}
