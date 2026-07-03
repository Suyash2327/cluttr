import { useState } from "react";
import { LuPlus, LuFlame, LuTarget, LuCircleAlert, LuLoaderCircle } from "react-icons/lu";
import type { Habit } from "../api/types";
import { PageHeader } from "../components/PageHeader";
import { HabitCard } from "../components/HabitCard";
import { HabitCardSkeleton } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";
import { AddEditHabitModal } from "../components/AddEditHabitModal";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useHabits } from "../context/HabitsContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { checkIn as apiCheckIn, deleteHabit, errorMessage } from "../api/client";
import { applyCheckIn, overallStats, greeting } from "../lib/habits";

type ModalState = { mode: "add" } | { mode: "edit"; habit: Habit } | null;

export const Dashboard = () => {
  const { habits, loading, error, refetch, upsert, remove } = useHabits();
  const { user } = useAuth();
  const { toast } = useToast();

  const [modal, setModal] = useState<ModalState>(null);
  const [toDelete, setToDelete] = useState<Habit | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const stats = overallStats(habits);
  const firstName = user?.name?.split(" ")[0] ?? "there";
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  async function handleCheckIn(habit: Habit, delta: 1 | -1) {
    setBusyId(habit._id);
    upsert(applyCheckIn(habit, delta)); // optimistic
    try {
      const updated = await apiCheckIn(habit._id, delta);
      upsert(updated);
    } catch (err) {
      upsert(habit); // revert
      toast(errorMessage(err, "Could not update progress"), "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete() {
    if (!toDelete) return;
    const habit = toDelete;
    try {
      await deleteHabit(habit._id);
      remove(habit._id);
      toast(`"${habit.title}" deleted`, "info");
    } catch (err) {
      toast(errorMessage(err, "Could not delete the habit"), "error");
    } finally {
      setToDelete(null);
    }
  }

  const pct = stats.totalHabits === 0 ? 0 : Math.round((stats.doneToday / stats.totalHabits) * 100);
  const microcopy =
    stats.totalHabits === 0
      ? "Add your first habit to get started."
      : pct === 100
        ? "Every habit is on track. Beautifully done!"
        : pct === 0
          ? "A fresh start. Pick one and begin."
          : `You're ${pct}% there. Keep the momentum going.`;

  return (
    <>
      <PageHeader
        title={
          <>
            {greeting()}, <span className="text-gradient-warm">{firstName}</span>
          </>
        }
        subtitle={today}
        action={
          <button onClick={() => setModal({ mode: "add" })} className="btn btn-primary">
            <LuPlus className="text-base" /> Add habit
          </button>
        }
      />

      {/* Today summary */}
      {!loading && !error && habits.length > 0 && (
        <div className="clay animate-fade-up mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-lg font-semibold text-ink">
                {stats.doneToday} of {stats.totalHabits} on track
              </p>
              <span className="text-sm font-semibold text-primary">{pct}%</span>
            </div>
            <div className="clay-inset mt-2 h-3 w-full overflow-hidden rounded-full">
              <div
                className="h-full rounded-full bg-gradient-to-r from-secondary to-primary transition-all duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-muted">{microcopy}</p>
          </div>
          <div className="flex gap-2 sm:flex-col">
            <span className="chip chip-fire">
              <LuFlame className="text-xs" /> {stats.activeStreaks} active streak{stats.activeStreaks === 1 ? "" : "s"}
            </span>
            <span className="chip chip-accent">
              <LuTarget className="text-xs" /> Best {stats.longestStreak}
            </span>
          </div>
        </div>
      )}

      {/* States */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <HabitCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={LuCircleAlert}
          title="Couldn't load your habits"
          message={error}
          action={
            <button onClick={refetch} className="btn btn-primary">
              <LuLoaderCircle className="text-base" /> Try again
            </button>
          }
        />
      ) : habits.length === 0 ? (
        <EmptyState
          icon={LuTarget}
          title="No habits yet"
          message="Every streak starts with a single check-in. Create your first habit and start building momentum today."
          action={
            <button onClick={() => setModal({ mode: "add" })} className="btn btn-primary">
              <LuPlus className="text-base" /> Create your first habit
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {habits.map((habit) => (
            <HabitCard
              key={habit._id}
              habit={habit}
              busy={busyId === habit._id}
              onCheckIn={handleCheckIn}
              onEdit={(h) => setModal({ mode: "edit", habit: h })}
              onDelete={(h) => setToDelete(h)}
            />
          ))}
        </div>
      )}

      {modal && (
        <AddEditHabitModal
          habit={modal.mode === "edit" ? modal.habit : null}
          onClose={() => setModal(null)}
          onSaved={upsert}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete this habit?"
          message={`"${toDelete.title}" and all of its progress will be permanently removed.`}
          confirmLabel="Delete habit"
          onConfirm={handleDelete}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
};
