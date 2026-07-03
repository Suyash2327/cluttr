import type { ReactNode } from "react";
import { LuFlame, LuChartColumn, LuTrophy } from "react-icons/lu";
import { Logo } from "./Logo";

const FEATURES = [
  { icon: LuFlame, title: "Build streaks", text: "Show up daily and watch the fire grow." },
  { icon: LuChartColumn, title: "See your progress", text: "Heatmaps and trends that keep you honest." },
  { icon: LuTrophy, title: "Earn rewards", text: "Unlock badges as your habits compound." },
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden p-12 lg:flex lg:flex-col lg:justify-between">
        <div
          className="absolute inset-0 -z-10"
          style={{ background: "linear-gradient(150deg, #fffbeb 0%, #fef3c7 45%, #fde9c8 100%)" }}
        />
        <div className="absolute -right-16 -top-16 -z-10 h-72 w-72 rounded-full bg-secondary/25 blur-3xl animate-float" />
        <div className="absolute -bottom-20 left-10 -z-10 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />

        <Logo size={44} />

        <div className="max-w-md">
          <h1 className="font-display text-5xl font-semibold leading-tight text-ink">
            Build habits that <span className="text-gradient-warm">actually stick.</span>
          </h1>
          <p className="mt-4 text-lg text-ink-soft">
            HabiTab turns everyday intentions into streaks, stats, and rewards — so progress feels as good as it looks.
          </p>

          <div className="mt-10 flex flex-col gap-4">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-xl text-primary shadow-[0_10px_20px_-12px_rgba(217,119,6,0.6)]">
                  <Icon />
                </span>
                <div>
                  <p className="font-semibold text-ink">{title}</p>
                  <p className="text-sm text-muted">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-sm text-muted">Tiny habits, remarkable results.</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <Logo size={44} />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
