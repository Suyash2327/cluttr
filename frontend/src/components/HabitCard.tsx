import { LuFlame, LuMinus, LuPencilLine, LuTrash2, LuCheck, LuTrophy } from "react-icons/lu";
import type { Habit } from "../api/types";
import { ProgressRing } from "./ProgressRing";
import { accentOf, iconOf } from "../lib/presets";
import { periodProgress, todayCount, FREQUENCY_LABEL, PERIOD_NOUN } from "../lib/habits";

interface Props {
  habit: Habit;
  busy?: boolean;
  onCheckIn: (habit: Habit, delta: 1 | -1) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
}

export function HabitCard({ habit, busy, onCheckIn, onEdit, onDelete }: Props) {
  const accent = accentOf(habit.color);
  const Icon = iconOf(habit.icon);
  const { count, target, percent, done } = periodProgress(habit);
  const canUndo = todayCount(habit) > 0;
  const noun = PERIOD_NOUN[habit.frequency];
  const unitLabel = habit.unit?.trim() || (target > 1 ? "times" : "");

  return (
    <article
      className="clay group flex flex-col gap-4 p-5 transition-transform duration-300 hover:-translate-y-1"
      style={done ? { boxShadow: `0 0 0 2px ${accent.hex}, 0 22px 45px -22px ${accent.glow}` } : undefined}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <span
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-xl"
          style={{ background: accent.soft, color: accent.hex }}
        >
          <Icon />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-lg font-semibold text-ink">{habit.title}</h3>
          <p className="truncate text-sm text-muted">
            {habit.goal?.trim() ? habit.goal : `${target} ${unitLabel || "check-in"}${target > 1 ? "s" : ""}`}
            <span className="mx-1.5 text-line-strong">·</span>
            {FREQUENCY_LABEL[habit.frequency]}
          </p>
        </div>
        <div className="flex shrink-0 gap-1 opacity-60 transition-opacity group-hover:opacity-100">
          <button onClick={() => onEdit(habit)} className="icon-btn !h-9 !w-9" aria-label={`Edit ${habit.title}`}>
            <LuPencilLine className="text-sm" />
          </button>
          <button
            onClick={() => onDelete(habit)}
            className="icon-btn !h-9 !w-9 hover:!bg-danger-soft hover:!text-danger"
            aria-label={`Delete ${habit.title}`}
          >
            <LuTrash2 className="text-sm" />
          </button>
        </div>
      </div>

      {/* Streak + best */}
      <div className="flex flex-wrap items-center gap-2">
        {habit.streak > 0 ? (
          <span className="chip chip-fire">
            <LuFlame className="text-xs" /> {habit.streak}-{habit.frequency === "daily" ? "day" : habit.frequency === "weekly" ? "week" : "month"} streak
          </span>
        ) : (
          <span className="chip chip-soft">Start your streak today</span>
        )}
        {habit.bestStreak > 1 && (
          <span className="chip bg-cream text-muted">
            <LuTrophy className="text-xs" /> Best {habit.bestStreak}
          </span>
        )}
      </div>

      {/* Ring */}
      <div className="flex justify-center py-1">
        <ProgressRing percent={percent} accent={accent.hex} size={130} stroke={13}>
          <span className="font-display text-3xl font-semibold leading-none text-ink">
            {count}
            <span className="text-lg text-muted">/{target}</span>
          </span>
          <span className="mt-1 text-xs font-medium text-muted">{done ? "Complete!" : `${percent}%`}</span>
        </ProgressRing>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onCheckIn(habit, -1)}
          disabled={busy || !canUndo}
          className="icon-btn"
          aria-label="Undo today's check-in"
        >
          <LuMinus />
        </button>
        <button
          onClick={() => onCheckIn(habit, 1)}
          disabled={busy}
          className={`btn flex-1 ${done ? "btn-accent" : "btn-primary"}`}
        >
          {done ? (
            <>
              <LuCheck className="text-base" /> Done {noun}!
            </>
          ) : (
            <>Check in</>
          )}
        </button>
      </div>
    </article>
  );
}
