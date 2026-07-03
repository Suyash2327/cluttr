export type Frequency = "daily" | "weekly" | "monthly";
export interface Completion {
    date: Date | string;
    count?: number | null;
}
/** Stable integer bucket for the local calendar day/week/month of `date`. */
export declare function periodIndex(date: Date, frequency: Frequency): number;
/**
 * Current consecutive streak ending at the present period. The current period
 * being unfinished does not break the streak (grace period) — only a fully
 * missed previous period does.
 */
export declare function computeStreak(completions: Completion[], frequency: Frequency, targetCount: number): number;
/** Longest consecutive run of completed periods across the habit's whole history. */
export declare function computeBestStreak(completions: Completion[], frequency: Frequency, targetCount: number): number;
//# sourceMappingURL=streak.d.ts.map