import type { DayCell } from "../../lib/habits";

const LEVEL_COLORS = ["#f1e4d3", "#fde68a", "#fcd34d", "#f59e0b", "#d97706"];
const WEEKDAYS = ["", "Mon", "", "Wed", "", "Fri", ""];

export function CalendarHeatmap({ cells }: { cells: DayCell[] }) {
  // Pad the front so the first column starts on a Sunday-aligned grid.
  const startPad = cells.length ? cells[0]!.date.getDay() : 0;
  const padded: (DayCell | null)[] = [...Array(startPad).fill(null), ...cells];
  const weeks: (DayCell | null)[][] = [];
  for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));

  const total = cells.reduce((a, c) => a + c.count, 0);

  return (
    <div
      className="flex flex-col gap-3"
      role="img"
      aria-label={`Activity heatmap: ${total} check-in${total === 1 ? "" : "s"} over the last ${cells.length} days`}
    >
      <div className="overflow-x-auto pb-1">
        <div className="flex gap-2">
          {/* Weekday ticks */}
          <div className="flex flex-col gap-1 pr-1 pt-0.5">
            {WEEKDAYS.map((d, i) => (
              <span key={i} className="h-3.5 text-[10px] leading-[14px] text-muted">
                {d}
              </span>
            ))}
          </div>

          {/* Week columns */}
          <div className="flex gap-1">
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-1">
                {week.map((cell, di) =>
                  cell ? (
                    (() => {
                      const label = `${cell.count} check-in${cell.count === 1 ? "" : "s"} · ${cell.date.toLocaleDateString(
                        undefined,
                        { month: "short", day: "numeric" }
                      )}`;
                      return (
                        <div
                          key={di}
                          className="h-3.5 w-3.5 rounded-[4px] transition-transform hover:scale-125"
                          style={{ background: LEVEL_COLORS[cell.level] }}
                          title={label}
                          aria-label={label}
                        />
                      );
                    })()
                  ) : (
                    <div key={di} className="h-3.5 w-3.5" />
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted">
        <span>Less</span>
        {LEVEL_COLORS.map((c) => (
          <span key={c} className="h-3 w-3 rounded-[4px]" style={{ background: c }} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
