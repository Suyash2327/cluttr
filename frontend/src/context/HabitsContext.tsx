import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Habit } from "../api/types";
import { getDashboard, errorMessage } from "../api/client";
import { useAuth } from "./AuthContext";

interface HabitsApi {
  habits: Habit[];
  loading: boolean;
  error: string;
  refetch: () => void;
  upsert: (habit: Habit) => void;
  remove: (id: string) => void;
}

const HabitsContext = createContext<HabitsApi | null>(null);

export function HabitsProvider({ children }: { children: ReactNode }) {
  const { updateUser } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getDashboard();
      setHabits(data.habits);
      if (data.user) updateUser(data.user); // keep the cached profile fresh
    } catch (err) {
      setError(errorMessage(err, "Could not load your habits"));
    } finally {
      setLoading(false);
    }
  }, [updateUser]);

  useEffect(() => {
    void load();
  }, [load]);

  const upsert = useCallback((habit: Habit) => {
    setHabits((prev) => {
      const exists = prev.some((h) => h._id === habit._id);
      return exists ? prev.map((h) => (h._id === habit._id ? habit : h)) : [habit, ...prev];
    });
  }, []);

  const remove = useCallback((id: string) => {
    setHabits((prev) => prev.filter((h) => h._id !== id));
  }, []);

  return (
    <HabitsContext.Provider value={{ habits, loading, error, refetch: load, upsert, remove }}>
      {children}
    </HabitsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useHabits(): HabitsApi {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error("useHabits must be used within HabitsProvider");
  return ctx;
}
