import type { IconType } from "react-icons";
import type { ReactNode } from "react";

interface Props {
  icon: IconType;
  label: string;
  value: ReactNode;
  accent?: string;
  hint?: string;
}

export function StatCard({ icon: Icon, label, value, accent = "#d97706", hint }: Props) {
  return (
    <div className="clay-sm flex items-center gap-4 p-4">
      <span
        className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-xl"
        style={{ background: `${accent}1a`, color: accent }}
      >
        <Icon />
      </span>
      <div className="min-w-0">
        <p className="font-display text-2xl font-semibold leading-tight text-ink">{value}</p>
        <p className="truncate text-xs font-medium text-muted">{hint ?? label}</p>
      </div>
    </div>
  );
}
