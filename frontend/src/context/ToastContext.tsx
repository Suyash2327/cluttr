import { createContext, useCallback, useContext, useRef, useState } from "react";
import type { ReactNode } from "react";
import { LuCircleCheck, LuCircleAlert, LuInfo, LuX } from "react-icons/lu";

type ToastType = "success" | "error" | "info";
interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastApi {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const ICON: Record<ToastType, typeof LuInfo> = {
  success: LuCircleCheck,
  error: LuCircleAlert,
  info: LuInfo,
};

const ACCENT: Record<ToastType, string> = {
  success: "#059669",
  error: "#dc2626",
  info: "#2563eb",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  const remove = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, type: ToastType = "info") => {
      const id = (counter.current += 1);
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => remove(id), 3600);
    },
    [remove]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed top-4 right-4 z-[200] flex w-[min(92vw,22rem)] flex-col gap-2">
        {toasts.map((t) => {
          const Icon = ICON[t.type];
          return (
            <div
              key={t.id}
              role="status"
              className="clay-sm animate-pop flex items-start gap-3 rounded-2xl px-4 py-3"
            >
              <span
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white"
                style={{ background: ACCENT[t.type] }}
              >
                <Icon className="text-base" />
              </span>
              <p className="flex-1 text-sm font-medium text-ink-soft">{t.message}</p>
              <button
                onClick={() => remove(t.id)}
                aria-label="Dismiss"
                className="text-muted transition-colors hover:text-ink"
              >
                <LuX />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
