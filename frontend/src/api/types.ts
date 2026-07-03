export type Frequency = "daily" | "weekly" | "monthly";

export interface Completion {
  date: string;
  count: number;
}

export interface Habit {
  _id: string;
  title: string;
  goal: string;
  targetCount: number;
  unit: string;
  frequency: Frequency;
  color: string;
  icon: string;
  streak: number;
  bestStreak: number;
  completions: Completion[];
  createdAt: string;
  updatedAt: string;
}

export interface User {
  name: string;
  email: string;
}

export interface HabitInput {
  title: string;
  goal: string;
  targetCount: number;
  unit: string;
  frequency: Frequency;
  color: string;
  icon: string;
}
