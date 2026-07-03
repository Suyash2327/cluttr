import { NavLink, useNavigate } from "react-router-dom";
import { LuHouse, LuChartColumn, LuTrophy, LuLogOut, LuX } from "react-icons/lu";
import type { IconType } from "react-icons";
import { Logo } from "./Logo";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

interface NavItem {
  to: string;
  label: string;
  icon: IconType;
}

const NAV: NavItem[] = [
  { to: "/dashboard", label: "Today", icon: LuHouse },
  { to: "/analytics", label: "Analytics", icon: LuChartColumn },
  { to: "/rewards", label: "Rewards", icon: LuTrophy },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const initial = (user?.name?.trim()?.[0] ?? "?").toUpperCase();

  function handleLogout() {
    logout();
    toast("Signed out. See you soon!", "info");
    navigate("/signin");
  }

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col gap-6 p-5 transition-transform duration-300 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="clay flex h-full flex-col gap-6 p-5">
          <div className="flex items-center justify-between">
            <Logo />
            <button onClick={onClose} className="icon-btn lg:hidden" aria-label="Close menu">
              <LuX />
            </button>
          </div>

          <nav className="flex flex-col gap-1.5">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-secondary to-primary text-white shadow-[0_12px_22px_-12px_rgba(217,119,6,0.7)]"
                      : "text-ink-soft hover:bg-cream hover:text-primary"
                  }`
                }
              >
                <Icon className="text-lg" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto flex flex-col gap-3">
            <div className="clay-inset flex items-center gap-3 p-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-secondary to-primary font-display text-lg font-semibold text-white">
                {initial}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{user?.name ?? "Welcome"}</p>
                <p className="truncate text-xs text-muted">{user?.email ?? ""}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="btn btn-ghost w-full">
              <LuLogOut className="text-base" />
              Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
