import { useState } from "react";
import type { ReactNode } from "react";
import { LuMenu } from "react-icons/lu";
import { Sidebar } from "./Sidebar";
import { Logo } from "./Logo";

export function Layout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen lg:flex">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line/70 bg-cream/80 px-4 py-3 backdrop-blur-md lg:hidden">
          <Logo />
          <button onClick={() => setMenuOpen(true)} className="icon-btn" aria-label="Open menu">
            <LuMenu />
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
