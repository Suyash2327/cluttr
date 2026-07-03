import type { Completion, Frequency, Habit } from "../api/types";

/** Stable integer bucket for the local day/week/month — mirrors the backend. */
export function periodIndex(date: Date, frequency: Frequency): number {
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();
  const dayNumber = Math.floor(Date.UTC(y, m, d) / 86_400_000);
  if (frequency === "weekly") return Math.floor(dayNumber / 7);
  if (frequency === "monthly") return y * 12 + m;
  return dayNumber;
}

/** 'YYYY-MM-DD' in local time. */
export function localDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// --- Streak math (mirrors backend/src/streak.ts so optimistic updates agree) ---

function completedPeriodSet(completions: Completion[], frequency: Frequency, targetCount: number): Set<number> {
  const totals = new Map<number, number>();
  for (const c of completions) {
    const d = new Date(c.date);
    if (Number.isNaN(d.getTime())) continue;
    const idx = periodIndex(d, frequency);
    totals.set(idx, (totals.get(idx) ?? 0) + (c.count || 0));
  }
  const target = Math.max(1, targetCount);
  const done = new Set<number>();
  for (const [idx, total] of totals) if (total >= target) done.add(idx);
  return done;
}

export function computeStreak(completions: Completion[], frequency: Frequency, targetCount: number): number {
  const done = completedPeriodSet(completions, frequency, targetCount);
  if (done.size === 0) return 0;
  let idx = periodIndex(new Date(), frequency);
  if (!done.has(idx)) idx -= 1; // grace: current unfinished period doesn't break the streak
  let streak = 0;
  while (done.has(idx)) {
    streak += 1;
    idx -= 1;
  }
  return streak;
}

export function computeBestStreak(completions: Completion[], frequency: Frequency, targetCount: number): number {
  const arr = [...completedPeriodSet(completions, frequency, targetCount)].sort((a, b) => a - b);
  if (arr.length === 0) return 0;
  let best = 1;
  let run = 1;
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] === (arr[i - 1] as number) + 1) {
      run += 1;
      best = Math.max(best, run);
    } else {
      run = 1;
    }
  }
  return best;
}

export interface PeriodProgress {
  count: number;
  target: number;
  percent: number;
  done: boolean;
}

/** Progress within the habit's current period (today / this week / this month). */
export function periodProgress(habit: Habit): PeriodProgress {
  const target = Math.max(1, habit.targetCount || 1);
  const now = periodIndex(new Date(), habit.frequency);
  let count = 0;
  for (const c of habit.completions) {
    if (periodIndex(new Date(c.date), habit.frequency) === now) count += c.count || 0;
  }
  const percent = Math.min(100, Math.round((count / target) * 100));
  return { count, target, percent, done: count >= target };
}

/** How many times the habit was logged today (calendar day). */
export function todayCount(habit: Habit): number {
  const today = periodIndex(new Date(), "daily");
  let count = 0;
  for (const c of habit.completions) {
    if (periodIndex(new Date(c.date), "daily") === today) count += c.count || 0;
  }
  return count;
}

/** Optimistic local update of today's completion before the server responds. */
export function applyCheckIn(habit: Habit, delta: 1 | -1): Habit {
  const today = periodIndex(new Date(), "daily");
  const completions = habit.completions.map((c) => ({ ...c }));
  const idx = completions.findIndex((c) => periodIndex(new Date(c.date), "daily") === today);

  if (idx >= 0) {
    const entry = completions[idx]!;
    entry.count += delta;
    if (entry.count <= 0) completions.splice(idx, 1);
  } else if (delta > 0) {
    completions.push({ date: new Date().toISOString(), count: delta });
  }

  const streak = computeStreak(completions, habit.frequency, habit.targetCount);
  const bestStreak = Math.max(habit.bestStreak || 0, computeBestStreak(completions, habit.frequency, habit.targetCount));
  return { ...habit, completions, streak, bestStreak };
}

export const FREQUENCY_LABEL: Record<Frequency, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
};

export const PERIOD_NOUN: Record<Frequency, string> = {
  daily: "today",
  weekly: "this week",
  monthly: "this month",
};

export interface DayCell {
  key: string;
  date: Date;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

function levelFor(count: number): DayCell["level"] {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

/** Total check-ins per calendar day across all habits, for the last `days` days. */
export function dailyActivity(habits: Habit[], days: number): DayCell[] {
  const counts = new Map<string, number>();
  for (const h of habits) {
    for (const c of h.completions) {
      const key = localDayKey(new Date(c.date));
      counts.set(key, (counts.get(key) ?? 0) + (c.count || 0));
    }
  }

  const cells: DayCell[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = localDayKey(d);
    const count = counts.get(key) ?? 0;
    cells.push({ key, date: d, count, level: levelFor(count) });
  }
  return cells;
}

export interface OverallStats {
  totalHabits: number;
  doneToday: number;
  completionRate: number; // % of habits whose current period is complete
  activeStreaks: number;
  longestStreak: number;
  totalCheckins: number;
}

export function overallStats(habits: Habit[]): OverallStats {
  let doneToday = 0;
  let activeStreaks = 0;
  let longestStreak = 0;
  let totalCheckins = 0;

  for (const h of habits) {
    if (periodProgress(h).done) doneToday += 1;
    if (h.streak > 0) activeStreaks += 1;
    longestStreak = Math.max(longestStreak, h.bestStreak || 0, h.streak || 0);
    for (const c of h.completions) totalCheckins += c.count || 0;
  }

  const totalHabits = habits.length;
  const completionRate = totalHabits === 0 ? 0 : Math.round((doneToday / totalHabits) * 100);
  return { totalHabits, doneToday, completionRate, activeStreaks, longestStreak, totalCheckins };
}

/** Greeting that respects the time of day. */
export function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Still up";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
}
