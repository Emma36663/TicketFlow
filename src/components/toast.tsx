"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";

// ── Types ────────────────────────────────────────────────

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  createdAt: number;
}

type ToastAction =
  | { type: "ADD"; toast: ToastItem }
  | { type: "REMOVE"; id: string };

interface ToastAPI {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

// ── Reducer ──────────────────────────────────────────────

function toastReducer(
  state: ToastItem[],
  action: ToastAction,
): ToastItem[] {
  switch (action.type) {
    case "ADD":
      return [...state, action.toast];
    case "REMOVE":
      return state.filter((t) => t.id !== action.id);
  }
}

// ── Context ──────────────────────────────────────────────

const ToastDispatchContext = createContext<
  React.Dispatch<ToastAction> | undefined
>(undefined);

// ── Icons ────────────────────────────────────────────────

const TOAST_ICONS: Record<ToastType, string> = {
  success: "✅",
  error: "❌",
  info: "ℹ️",
};

const TOAST_BORDERS: Record<ToastType, string> = {
  success: "border-green-500",
  error: "border-red-500",
  info: "border-blue-500",
};

// ── Single Toast Item ────────────────────────────────────

function ToastItemView({
  toast,
  onRemove,
}: {
  toast: ToastItem;
  onRemove: (id: string) => void;
}) {
  const [visible, setVisible] = useState(true);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const removeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-dismiss after 3s
  useEffect(() => {
    dismissTimerRef.current = setTimeout(() => {
      setVisible(false);
    }, 3000);

    return () => {
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    };
  }, []);

  // Remove from DOM after fade-out animation duration (200ms) when visible becomes false
  useEffect(() => {
    if (!visible) {
      removeTimerRef.current = setTimeout(() => {
        onRemove(toast.id);
      }, 200);
      return () => {
        if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
      };
    }
  }, [visible, toast.id, onRemove]);

  // Also remove on animationend (graceful browser fallback)
  const handleAnimationEnd = () => {
    if (!visible) {
      if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
      onRemove(toast.id);
    }
  };

  return (
    <div
      className={`flex items-start gap-3 bg-white rounded-lg shadow-lg border-l-4 ${TOAST_BORDERS[toast.type]} p-4 w-full max-w-sm pointer-events-auto`}
      style={{
        animation: visible
          ? "toast-slide-in 0.3s ease-out forwards"
          : "toast-fade-out 0.2s ease-in forwards",
      }}
      onAnimationEnd={handleAnimationEnd}
      role="alert"
    >
      <span className="text-lg leading-none shrink-0 mt-0.5">
        {TOAST_ICONS[toast.type]}
      </span>
      <p className="text-sm text-gray-700 flex-1 break-words">
        {toast.message}
      </p>
      <button
        onClick={() => setVisible(false)}
        className="shrink-0 text-gray-400 hover:text-gray-600 transition-colors leading-none"
        aria-label="关闭通知"
      >
        ×
      </button>
    </div>
  );
}

// ── Toast Provider ───────────────────────────────────────

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, dispatch] = useReducer(toastReducer, []);

  const handleRemove = useCallback((id: string) => {
    dispatch({ type: "REMOVE", id });
  }, []);

  return (
    <ToastDispatchContext.Provider value={dispatch}>
      {children}
      <div
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"
        aria-live="polite"
        aria-label="通知"
      >
        {toasts.map((t) => (
          <ToastItemView key={t.id} toast={t} onRemove={handleRemove} />
        ))}
      </div>
    </ToastDispatchContext.Provider>
  );
}

// ── Hook ─────────────────────────────────────────────────

export function useToast(): ToastAPI {
  const dispatch = useContext(ToastDispatchContext);
  if (!dispatch) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  const createToast = useCallback(
    (type: ToastType, message: string) => {
      const toast: ToastItem = {
        id: crypto.randomUUID(),
        type,
        message,
        createdAt: Date.now(),
      };
      dispatch({ type: "ADD", toast });
    },
    [dispatch],
  );

  return {
    success: useCallback(
      (message: string) => createToast("success", message),
      [createToast],
    ),
    error: useCallback(
      (message: string) => createToast("error", message),
      [createToast],
    ),
    info: useCallback(
      (message: string) => createToast("info", message),
      [createToast],
    ),
  };
}
