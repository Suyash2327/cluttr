import axios, { AxiosError } from "axios";
import type { Habit, HabitInput, User } from "./types";

export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export const TOKEN_KEY = "token";
export const USER_KEY = "user";

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach the bearer token to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On auth failure, clear the session and bounce to sign-in.
api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    const status = error.response?.status;
    const path = window.location.pathname;
    if ((status === 401 || status === 403) && path !== "/signin" && path !== "/signup") {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.location.assign("/signin");
    }
    return Promise.reject(error);
  }
);

/** Pull a human-readable message out of an axios error. */
export function errorMessage(err: unknown, fallback = "Something went wrong"): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (err.code === "ERR_NETWORK") return "Can't reach the server. Is the backend running?";
  }
  return fallback;
}

// ---- Auth ----
export async function signup(input: { name: string; email: string; password: string }) {
  const { data } = await api.post<{ message: string }>("/signup", input);
  return data;
}

export async function signin(input: { email: string; password: string }) {
  const { data } = await api.post<{ message: string; token: string; user: User }>("/signin", input);
  return data;
}

export async function getMe() {
  const { data } = await api.get<{ user: User }>("/me");
  return data.user;
}

// ---- Habits ----
export async function getDashboard() {
  const { data } = await api.get<{ user: User | null; habits: Habit[] }>("/dashboard");
  return data;
}

export async function addHabit(input: HabitInput) {
  const { data } = await api.post<{ message: string; habit: Habit }>("/dashboard/addHabit", input);
  return data.habit;
}

export async function updateHabit(id: string, input: Partial<HabitInput>) {
  const { data } = await api.patch<{ message: string; habit: Habit }>(`/dashboard/habit/${id}`, input);
  return data.habit;
}

export async function deleteHabit(id: string) {
  const { data } = await api.delete<{ message: string }>(`/dashboard/habit/${id}`);
  return data;
}

export async function checkIn(id: string, delta: 1 | -1) {
  const { data } = await api.post<{ message: string; habit: Habit }>(`/dashboard/habit/${id}/checkin`, { delta });
  return data.habit;
}
