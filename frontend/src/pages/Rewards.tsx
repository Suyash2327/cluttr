import { LuPartyPopper, LuCircleAlert, LuLoaderCircle } from "react-icons/lu";
import { PageHeader } from "../components/PageHeader";
import { AchievementCard } from "../components/AchievementCard";
import { EmptyState } from "../components/EmptyState";
import { Skel } from "../components/Skeleton";
import { useHabits } from "../context/HabitsContext";
import { evaluateAchievements } from "../lib/achievements";

export const Rewards = () => {
  const { habits, loading, error, refetch } = useHabits();

  const achievements = evaluateAchievements(habits);
  const unlocked = achievements.filter((a) => a.unlocked);
  const locked = achievements.filter((a) => !a.unlocked).sort((a, b) => b.progress - a.progress);
  const ordered = [...unlocked, ...locked];
  const pct = achievements.length ? Math.round((unlocked.length / achievements.length) * 100) : 0;
  const next = locked.find((a) => a.progress > 0) ?? locked[0];

  return (
    <>
      <PageHeader title="Rewards" subtitle="Badges you earn as your habits compound." />

      {loading ? (
        <div className="flex flex-col gap-6">
          <Skel className="h-28 rounded-3xl" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skel key={i} className="h-52 rounded-2xl" />
            ))}
          </div>
        </div>
      ) : error ? (
        <EmptyState
          icon={LuCircleAlert}
          title="Couldn't load your rewards"
          message={error}
          action={
            <button onClick={refetch} className="btn btn-primary">
              <LuLoaderCircle className="text-base" /> Try again
            </button>
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          {/* Summary */}
          <div className="clay flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-secondary to-primary text-3xl text-white shadow-[0_14px_24px_-12px_rgba(217,119,6,0.7)]">
                <LuPartyPopper />
              </span>
              <div>
                <p className="font-display text-2xl font-semibold text-ink">
                  {unlocked.length} of {achievements.length} unlocked
                </p>
                <p className="text-sm text-muted">
                  {next ? `Next up: ${next.name} (${next.progress}%)` : "You've unlocked everything. Legendary!"}
                </p>
              </div>
            </div>
            <div className="w-full sm:w-64">
              <div className="clay-inset h-3 w-full overflow-hidden rounded-full">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-secondary to-primary transition-all duration-700"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-1.5 text-right text-xs font-medium text-muted">{pct}% complete</p>
            </div>
          </div>

          {/* Badge grid */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {ordered.map((a) => (
              <AchievementCard key={a.id} achievement={a} />
            ))}
          </div>
        </div>
      )}
    </>
  );
};
