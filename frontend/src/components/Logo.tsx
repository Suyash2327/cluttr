import { LuFlame } from "react-icons/lu";

export function Logo({ showWord = true, size = 40 }: { showWord?: boolean; size?: number }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <span
        className="grid place-items-center rounded-2xl text-white shadow-[0_10px_20px_-8px_rgba(217,119,6,0.7),inset_0_1px_1px_rgba(255,255,255,0.5)]"
        style={{
          width: size,
          height: size,
          background: "linear-gradient(135deg, #fbbf24, #d97706 60%, #ea580c)",
        }}
      >
        <LuFlame style={{ fontSize: size * 0.5 }} />
      </span>
      {showWord && (
        <span className="font-display text-2xl font-semibold tracking-tight text-ink">
          Habi<span className="text-gradient-warm">Tab</span>
        </span>
      )}
    </div>
  );
}
