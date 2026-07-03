import type { IconType } from "react-icons";
import type { ReactNode } from "react";

interface Props {
  icon: IconType;
  title: string;
  message: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, message, action }: Props) {
  return (
    <div className="clay animate-fade-up flex flex-col items-center gap-4 px-6 py-14 text-center">
      <span className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-cream to-cream-deep text-4xl text-primary animate-float">
        <Icon />
      </span>
      <div className="max-w-sm">
        <h3 className="font-display text-xl font-semibold text-ink">{title}</h3>
        <p className="mt-1 text-sm text-muted">{message}</p>
      </div>
      {action}
    </div>
  );
}
