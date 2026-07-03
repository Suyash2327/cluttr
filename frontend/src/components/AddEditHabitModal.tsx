import { useState } from "react";
import type { FormEvent } from "react";
import { LuLoaderCircle, LuX } from "react-icons/lu";
import { Modal } from "./Modal";
import type { Frequency, Habit, HabitInput } from "../api/types";
import { addHabit, updateHabit, errorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import { ACCENTS, ACCENT_KEYS, ICON_KEYS, accentOf, iconOf } from "../lib/presets";

interface Props {
  habit?: Habit | null;
  onClose: () => void;
  onSaved: (habit: Habit) => void;
}

const FREQUENCIES: Frequency[] = ["daily", "weekly", "monthly"];

export function AddEditHabitModal({ habit, onClose, onSaved }: Props) {
  const { toast } = useToast();
  const editing = Boolean(habit);

  const [title, setTitle] = useState(habit?.title ?? "");
  const [goal, setGoal] = useState(habit?.goal ?? "");
  const [targetCount, setTargetCount] = useState(String(habit?.targetCount ?? 1));
  const [unit, setUnit] = useState(habit?.unit ?? "");
  const [frequency, setFrequency] = useState<Frequency>(habit?.frequency ?? "daily");
  const [color, setColor] = useState(habit?.color ?? "amber");
  const [icon, setIcon] = useState(habit?.icon ?? "target");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const accent = accentOf(color);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Give your habit a name");
      return;
    }
    setError("");
    setSaving(true);

    const payload: HabitInput = {
      title: title.trim(),
      goal: goal.trim(),
      targetCount: Math.max(1, Math.round(Number(targetCount)) || 1),
      unit: unit.trim(),
      frequency,
      color,
      icon,
    };

    try {
      const saved = habit ? await updateHabit(habit._id, payload) : await addHabit(payload);
      toast(editing ? "Habit updated" : "Habit created — let's go!", "success");
      onSaved(saved);
      onClose();
    } catch (err) {
      const msg = errorMessage(err, "Could not save the habit");
      setError(msg);
      toast(msg, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal onClose={onClose} labelledBy="habit-modal-title">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex items-start justify-between">
          <div>
            <h2 id="habit-modal-title" className="font-display text-2xl font-semibold text-ink">
              {editing ? "Edit habit" : "New habit"}
            </h2>
            <p className="text-sm text-muted">Small steps, every day.</p>
          </div>
          <button type="button" onClick={onClose} className="icon-btn" aria-label="Close">
            <LuX />
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="h-title" className="text-sm font-semibold text-ink-soft">
            Habit name
          </label>
          <input
            id="h-title"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Morning run"
            className={`field ${error && !title.trim() ? "field-error" : ""}`}
            maxLength={80}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="h-goal" className="text-sm font-semibold text-ink-soft">
            Goal <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="h-goal"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="e.g. Run 5km along the river"
            className="field"
            maxLength={160}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="h-target" className="text-sm font-semibold text-ink-soft">
              Target / period
            </label>
            <input
              id="h-target"
              type="number"
              min={1}
              max={1000}
              value={targetCount}
              onChange={(e) => setTargetCount(e.target.value)}
              className="field"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="h-unit" className="text-sm font-semibold text-ink-soft">
              Unit <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="h-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="glasses, min, km…"
              className="field"
              maxLength={20}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-ink-soft">Frequency</span>
          <div className="clay-inset grid grid-cols-3 gap-1 p-1">
            {FREQUENCIES.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFrequency(f)}
                className={`rounded-xl py-2 text-sm font-semibold capitalize transition-all ${
                  frequency === f ? "bg-surface text-primary shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink-soft">Icon</span>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-9">
            {ICON_KEYS.map((key) => {
              const ItemIcon = iconOf(key);
              const selected = icon === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setIcon(key)}
                  aria-label={key}
                  aria-pressed={selected}
                  className="grid aspect-square place-items-center rounded-xl border text-lg transition-all"
                  style={{
                    background: selected ? accent.soft : "#fff",
                    color: selected ? accent.hex : "#78716c",
                    borderColor: selected ? accent.hex : "#f1e4d3",
                  }}
                >
                  <ItemIcon />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink-soft">Color</span>
          <div className="flex flex-wrap gap-2.5">
            {ACCENT_KEYS.map((key) => {
              const a = ACCENTS[key]!;
              const selected = color === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColor(key)}
                  aria-label={a.name}
                  aria-pressed={selected}
                  className="h-8 w-8 rounded-full transition-transform hover:scale-110"
                  style={{
                    background: a.hex,
                    boxShadow: selected ? `0 0 0 3px #fff, 0 0 0 5px ${a.hex}` : "inset 0 1px 1px rgba(255,255,255,0.4)",
                  }}
                />
              );
            })}
          </div>
        </div>

        {error && <p className="text-sm font-medium text-danger">{error}</p>}

        <div className="flex justify-end gap-3 pt-1">
          <button type="button" onClick={onClose} className="btn btn-ghost">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn btn-primary min-w-32">
            {saving ? <LuLoaderCircle className="animate-spin text-base" /> : editing ? "Save changes" : "Create habit"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
