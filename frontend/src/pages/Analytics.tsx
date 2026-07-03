import { Link } from "react-router-dom";
import { LuChartColumn, LuCircleCheckBig, LuFlame, LuTrophy, LuActivity, LuPlus, LuCircleAlert, LuLoaderCircle } from "react-icons/lu";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";
import { EmptyState } from "../components/EmptyState";
import { Skel } from "../components/Skeleton";
import { CalendarHeatmap } from "../components/charts/CalendarHeatmap";
import { TrendArea } from "../components/charts/TrendArea";
import { useHabits } from "../context/HabitsContext";
import { dailyActivity, overallStats, periodProgress, FREQUENCY_LABEL } from "../lib/habits";
import { accentOf, iconOf } from "../lib/presets";

export const Analytics = () => {
  const { habits, loading, error, refetch } = useHabits();

  const stats = overallStats(habits);
  const heatCells = dailyActivity(habits, 119);
  const trendCells = dailyActivity(habits, 30);
  const trendTotal = trendCells.reduce((a, c) => a + c.count, 0);
  const ranked = [...habits].sort((a, b) => (b.streak || 0) - (a.streak || 0));

  return (
    <>
      <PageHeader title="Analytics" subtitle="Your consistency, visualized." />

      {loading ? (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skel key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
          <Skel className="h-48 rounded-3xl" />
          <Skel className="h-56 rounded-3xl" />
        </div>
      ) : error ? (
        <EmptyState
          icon={LuCircleAlert}
          title="Couldn't load your analytics"
          message={error}
          action={
            <button onClick={refetch} className="btn btn-primary">
              <LuLoaderCircle className="text-base" /> Try again
            </button>
          }
        />
      ) : habits.length === 0 ? (
        <EmptyState
          icon={LuChartColumn}
          title="No analytics yet"
          message="Once you add habits and start checking in, your streaks, heatmap, and trends will appear here."
          action={
            <Link to="/dashboard" className="btn btn-primary">
              <LuPlus className="text-base" /> Add a habit
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard icon={LuCircleCheckBig} value={`${stats.completionRate}%`} label="On track" hint="Habits on track" accent="#059669" />
            <StatCard icon={LuFlame} value={stats.activeStreaks} label="Active streaks" hint="Active streaks" accent="#ea580c" />
            <StatCard icon={LuTrophy} value={stats.longestStreak} label="Longest streak" hint="Longest streak" accent="#d97706" />
            <StatCard icon={LuActivity} value={stats.totalCheckins} label="Total check-ins" hint="Total check-ins" accent="#047857" />
          </div>

          {/* Heatmap */}
          <section className="clay p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">Activity heatmap</h2>
              <span className="text-sm text-muted">Last 17 weeks</span>
            </div>
            <CalendarHeatmap cells={heatCells} />
          </section>

          {/* Trend */}
          <section className="clay p-5 sm:p-6">
            <div className="mb-2 flex items-end justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">Check-ins trend</h2>
              <div className="text-right">
                <p className="font-display text-2xl font-semibold text-ink">{trendTotal}</p>
                <p className="text-xs text-muted">last 30 days</p>
              </div>
            </div>
            <TrendArea cells={trendCells} />
          </section>

          {/* Per-habit breakdown */}
          <section className="clay p-5 sm:p-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Habit breakdown</h2>
            <div className="flex flex-col divide-y divide-line">
              {ranked.map((habit) => {
                const accent = accentOf(habit.color);
                const Icon = iconOf(habit.icon);
                const { count, target, percent } = periodProgress(habit);
                return (
                  <div key={habit._id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg"
                      style={{ background: accent.soft, color: accent.hex }}
                    >
                      <Icon />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-semibold text-ink">{habit.title}</p>
                        <span className="shrink-0 text-xs text-muted">
                          {count}/{target} · {FREQUENCY_LABEL[habit.frequency]}
                        </span>
                      </div>
                      <div className="clay-inset mt-1.5 h-2 w-full overflow-hidden rounded-full">
                        <div className="h-full rounded-full transition-all" style={{ width: `${percent}%`, background: accent.hex }} />
                      </div>
                    </div>
                    <span className="chip chip-soft shrink-0">
                      <LuFlame className="text-xs" /> {habit.streak}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </>
  );
};
