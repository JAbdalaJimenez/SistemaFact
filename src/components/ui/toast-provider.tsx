"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "warning" | "info";

interface ToastItem {
  id: string;
  title: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  show: (title: string, variant?: ToastVariant) => void;
  success: (title: string) => void;
  error: (title: string) => void;
  warning: (title: string) => void;
  info: (title: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (title: string, variant: ToastVariant = "info") => {
      const cleanTitle = String(title).replace(/^Error:\s*/i, "").trim();
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title: cleanTitle, variant }]);
      setTimeout(() => {
        dismiss(id);
      }, 4500);
    },
    [dismiss]
  );

  const api = useMemo<ToastContextValue>(
    () => ({
      show,
      success: (msg) => show(msg, "success"),
      error: (msg) => show(msg, "error"),
      warning: (msg) => show(msg, "warning"),
      info: (msg) => show(msg, "info"),
    }),
    [show]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          aria-atomic="true"
          className="fixed bottom-20 sm:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none"
        >
          {toasts.map((t) => {
            const styles =
              t.variant === "success"
                ? "bg-white border-success-600/40 text-oxford"
                : t.variant === "error"
                ? "bg-white border-destructive/40 text-oxford"
                : t.variant === "warning"
                ? "bg-white border-warning-600/40 text-oxford"
                : "bg-oxford border-oxford-800 text-white";

            const Icon =
              t.variant === "success"
                ? CheckCircle2
                : t.variant === "error"
                ? AlertCircle
                : t.variant === "warning"
                ? AlertTriangle
                : Info;

            const iconColor =
              t.variant === "success"
                ? "text-success"
                : t.variant === "error"
                ? "text-destructive"
                : t.variant === "warning"
                ? "text-warning"
                : "text-accent";

            return (
              <div
                key={t.id}
                role="status"
                className={`pointer-events-auto rounded-xl border px-4 py-3 shadow-lg flex items-start gap-3 animate-slide-up ${styles}`}
              >
                <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} strokeWidth={1.8} />
                <p className="text-xs font-medium leading-relaxed flex-1 break-words">
                  {t.title}
                </p>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  aria-label="Cerrar notificación"
                  className="shrink-0 opacity-60 hover:opacity-100 transition-opacity p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast debe usarse dentro de <ToastProvider>");
  }
  return ctx;
}
