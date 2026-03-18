import { ProblemEntry, TopicPoint, TrendPoint } from "@/lib/types";
import { formatDayKey } from "@/lib/scoring";

export function getDailyTrend(entries: ProblemEntry[], days = 14): TrendPoint[] {
  const now = new Date();
  const buckets = new Map<string, number>();

  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(now);
    date.setDate(now.getDate() - i);
    const key = date.toISOString().slice(0, 10);
    buckets.set(key, 0);
  }

  for (const entry of entries) {
    const key = formatDayKey(entry.date);
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) ?? 0) + entry.pointsAwarded);
    }
  }

  return Array.from(buckets.entries()).map(([date, points]) => ({ date, points }));
}

export function getTopicStats(entries: ProblemEntry[]): TopicPoint[] {
  const byTopic = new Map<string, { count: number; totalMinutes: number }>();

  for (const entry of entries) {
    const current = byTopic.get(entry.topic) ?? { count: 0, totalMinutes: 0 };
    current.count += 1;
    current.totalMinutes += entry.timeTakenMinutes;
    byTopic.set(entry.topic, current);
  }

  return Array.from(byTopic.entries())
    .map(([topic, data]) => ({
      topic,
      count: data.count,
      avgTime: Number((data.totalMinutes / data.count).toFixed(1)),
    }))
    .sort((a, b) => b.count - a.count);
}

export function getWeeklyPoints(entries: ProblemEntry[], referenceIso: string): number {
  const ref = new Date(referenceIso);
  const day = ref.getDay();
  const mondayOffset = day === 0 ? 6 : day - 1;

  const weekStart = new Date(ref);
  weekStart.setDate(ref.getDate() - mondayOffset);
  weekStart.setHours(0, 0, 0, 0);

  return entries
    .filter((entry) => new Date(entry.date).getTime() >= weekStart.getTime())
    .reduce((sum, entry) => sum + entry.pointsAwarded, 0);
}
