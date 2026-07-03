// Streak math shared by the check-in and dashboard routes.
// Everything is reduced to an integer "period index" so consecutiveness is a
// simple ±1 comparison and we never wrestle with timezones inside a loop.

export type Frequency = "daily" | "weekly" | "monthly";

export interface Completion {
    date: Date | string;
    count?: number | null;
}

/** Stable integer bucket for the local calendar day/week/month of `date`. */
export function periodIndex(date: Date, frequency: Frequency): number {
    const y = date.getFullYear();
    const m = date.getMonth();
    const d = date.getDate();
    const dayNumber = Math.floor(Date.UTC(y, m, d) / 86_400_000);

    if (frequency === "weekly") return Math.floor(dayNumber / 7);
    if (frequency === "monthly") return y * 12 + m;
    return dayNumber; // daily
}

/** Set of period indices in which the habit met its target. */
function completedPeriods(
    completions: Completion[],
    frequency: Frequency,
    targetCount: number
): Set<number> {
    const totals = new Map<number, number>();
    for (const c of completions) {
        const date = c.date instanceof Date ? c.date : new Date(c.date);
        if (Number.isNaN(date.getTime())) continue;
        const idx = periodIndex(date, frequency);
        totals.set(idx, (totals.get(idx) ?? 0) + (c.count ?? 0));
    }

    const target = Math.max(1, targetCount);
    const done = new Set<number>();
    for (const [idx, total] of totals) {
        if (total >= target) done.add(idx);
    }
    return done;
}

/**
 * Current consecutive streak ending at the present period. The current period
 * being unfinished does not break the streak (grace period) — only a fully
 * missed previous period does.
 */
export function computeStreak(
    completions: Completion[],
    frequency: Frequency,
    targetCount: number
): number {
    const done = completedPeriods(completions, frequency, targetCount);
    if (done.size === 0) return 0;

    let idx = periodIndex(new Date(), frequency);
    if (!done.has(idx)) idx -= 1; // current period not done yet — start from previous

    let streak = 0;
    while (done.has(idx)) {
        streak += 1;
        idx -= 1;
    }
    return streak;
}

/** Longest consecutive run of completed periods across the habit's whole history. */
export function computeBestStreak(
    completions: Completion[],
    frequency: Frequency,
    targetCount: number
): number {
    const done = [...completedPeriods(completions, frequency, targetCount)].sort((a, b) => a - b);
    if (done.length === 0) return 0;

    let best = 1;
    let run = 1;
    for (let i = 1; i < done.length; i++) {
        if (done[i] === (done[i - 1] as number) + 1) {
            run += 1;
            best = Math.max(best, run);
        } else {
            run = 1;
        }
    }
    return best;
}
