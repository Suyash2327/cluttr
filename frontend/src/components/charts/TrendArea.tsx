import { useId } from "react";
import type { DayCell } from "../../lib/habits";

interface Props {
  cells: DayCell[];
  height?: number;
  accent?: string;
}

/** Lightweight responsive area chart of daily check-ins (SVG, no deps). */
export function TrendArea({ cells, height = 160, accent = "#d97706" }: Props) {
  const id = useId().replace(/:/g, "");
  const values = cells.map((c) => c.count);
  const n = values.length;
  const max = Math.max(1, ...values);

  const W = Math.max(1, n - 1);
  const H = 100;
  const padTop = 12;
  const padBottom = 4;
  const usable = H - padTop - padBottom;

  const points = values.map((v, i) => {
    const x = i;
    const y = padTop + (1 - v / max) * usable;
    return [x, y] as const;
  });

  const linePath = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  const areaPath = points.length
    ? `M0,${H} ${points.map(([x, y]) => `L${x},${y}`).join(" ")} L${W},${H} Z`
    : "";

  const total = values.reduce((a, b) => a + b, 0);

  return (
    <div>
      <svg width="100%" height={height} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`${total} check-ins over the last ${n} days`}>
        <defs>
          <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.32" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* subtle baseline */}
        <line x1="0" y1={H - padBottom} x2={W} y2={H - padBottom} stroke="#f1e4d3" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {areaPath && <path d={areaPath} fill={`url(#fill-${id})`} />}
        <path
          d={linePath}
          fill="none"
          stroke={accent}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
