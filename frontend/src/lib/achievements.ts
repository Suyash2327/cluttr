import type { IconType } from "react-icons";
import {
  LuSprout,
  LuFootprints,
  LuFlame,
  LuTrophy,
  LuCalendarCheck,
  LuTarget,
  LuLayers,
  LuStar,
  LuCrown,
  LuMedal,
  LuRocket,
  LuGem,
} from "react-icons/lu";
import type { Habit } from "../api/types";
import { overallStats } from "./habits";

export type Tier = "bronze" | "silver" | "gold";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: IconType;
  tier: Tier;
  unlocked: boolean;
  value: number;
  target: number;
  progress: number; // 0–100
}

interface Def {
  id: string;
  name: string;
  description: string;
  icon: IconType;
  tier: Tier;
  target: number;
  metric: (ctx: Ctx) => number;
}

interface Ctx {
  totalHabits: number;
  totalCheckins: number;
  maxStreak: number;
  perfectDay: number;
  activeStreaks: number;
}

const DEFS: Def[] = [
  { id: "first-habit", name: "First Step", description: "Create your very first habit", icon: LuSprout, tier: "bronze", target: 1, metric: (c) => c.totalHabits },
  { id: "first-checkin", name: "Off the Mark", description: "Log your first check-in", icon: LuFootprints, tier: "bronze", target: 1, metric: (c) => c.totalCheckins },
  { id: "streak-3", name: "Warming Up", description: "Reach a 3-day streak", icon: LuFlame, tier: "bronze", target: 3, metric: (c) => c.maxStreak },
  { id: "perfect-day", name: "Perfect Day", description: "Complete every habit in one day", icon: LuCalendarCheck, tier: "silver", target: 1, metric: (c) => c.perfectDay },
  { id: "streak-7", name: "Week Warrior", description: "Keep a 7-day streak alive", icon: LuTarget, tier: "silver", target: 7, metric: (c) => c.maxStreak },
  { id: "checkins-50", name: "Half Century", description: "Reach 50 total check-ins", icon: LuMedal, tier: "silver", target: 50, metric: (c) => c.totalCheckins },
  { id: "stacker", name: "Habit Stacker", description: "Track 5 habits at once", icon: LuLayers, tier: "silver", target: 5, metric: (c) => c.totalHabits },
  { id: "streak-14", name: "Fortnight", description: "Hold a 14-day streak", icon: LuStar, tier: "gold", target: 14, metric: (c) => c.maxStreak },
  { id: "active-3", name: "On a Roll", description: "Have 3 active streaks going", icon: LuRocket, tier: "gold", target: 3, metric: (c) => c.activeStreaks },
  { id: "checkins-100", name: "Centurion", description: "Reach 100 total check-ins", icon: LuGem, tier: "gold", target: 100, metric: (c) => c.totalCheckins },
  { id: "streak-30", name: "Monthly Master", description: "Achieve a 30-day streak", icon: LuTrophy, tier: "gold", target: 30, metric: (c) => c.maxStreak },
  { id: "streak-100", name: "Unbreakable", description: "Reach a legendary 100-day streak", icon: LuCrown, tier: "gold", target: 100, metric: (c) => c.maxStreak },
];

export function evaluateAchievements(habits: Habit[]): Achievement[] {
  const stats = overallStats(habits);
  const maxStreak = habits.reduce((m, h) => Math.max(m, h.bestStreak || 0, h.streak || 0), 0);
  const perfectDay = stats.totalHabits > 0 && stats.doneToday === stats.totalHabits ? 1 : 0;

  const ctx: Ctx = {
    totalHabits: stats.totalHabits,
    totalCheckins: stats.totalCheckins,
    maxStreak,
    perfectDay,
    activeStreaks: stats.activeStreaks,
  };

  return DEFS.map((def) => {
    const value = def.metric(ctx);
    const progress = Math.min(100, Math.round((value / def.target) * 100));
    return {
      id: def.id,
      name: def.name,
      description: def.description,
      icon: def.icon,
      tier: def.tier,
      target: def.target,
      value,
      unlocked: value >= def.target,
      progress,
    };
  });
}

export const TIER_STYLE: Record<Tier, { ring: string; from: string; to: string; label: string }> = {
  bronze: { ring: "#fcd9b6", from: "#f59e0b", to: "#b45309", label: "Bronze" },
  silver: { ring: "#e2e8f0", from: "#94a3b8", to: "#64748b", label: "Silver" },
  gold: { ring: "#fde68a", from: "#fbbf24", to: "#d97706", label: "Gold" },
};
