import { LuCheck, LuLock } from "react-icons/lu";
import type { Achievement } from "../lib/achievements";
import { TIER_STYLE } from "../lib/achievements";

export function AchievementCard({ achievement: a }: { achievement: Achievement }) {
  const tier = TIER_STYLE[a.tier];
  const Icon = a.icon;

  return (
    <div className={`clay-sm relative flex flex-col items-center gap-3 p-5 text-center transition-transform hover:-translate-y-0.5 ${a.unlocked ? "" : "opacity-90"}`}>
      {a.unlocked && (
        <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-accent text-xs text-white shadow-sm">
          <LuCheck />
        </span>
      )}

      <span
        className="grid h-16 w-16 place-items-center rounded-2xl text-2xl"
        style={
          a.unlocked
            ? {
                background: `linear-gradient(135deg, ${tier.from}, ${tier.to})`,
                color: "#fff",
                boxShadow: `0 12px 22px -10px ${tier.to}, inset 0 1px 1px rgba(255,255,255,0.5)`,
              }
            : { background: "#f5efe4", color: "#a8a29e" }
        }
      >
        {a.unlocked ? <Icon /> : <LuLock />}
      </span>

      <div>
        <h3 className="font-display text-base font-semibold text-ink">{a.name}</h3>
        <p className="mt-0.5 text-xs text-muted">{a.description}</p>
      </div>

      {a.unlocked ? (
        <span
          className="chip text-white"
          style={{ background: `linear-gradient(135deg, ${tier.from}, ${tier.to})` }}
        >
          {tier.label} · Unlocked
        </span>
      ) : (
        <div className="w-full">
          <div className="clay-inset h-2 w-full overflow-hidden rounded-full">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${a.progress}%`, background: `linear-gradient(90deg, ${tier.from}, ${tier.to})` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] font-medium text-muted">
            {a.value} / {a.target}
          </p>
        </div>
      )}
    </div>
  );
}
