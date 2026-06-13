import { X } from "lucide-react";
import clsx from "clsx";
import { useToastStore } from "../store/toastStore";

export function ToastStack() {
  const { toasts, remove } = useToastStore();

  return (
    <div className="fixed right-4 top-4 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={clsx(
            "flex items-start justify-between gap-3 rounded-md border px-4 py-3 text-sm shadow-soft",
            toast.tone === "error" && "border-red-200 bg-red-50 text-red-900",
            toast.tone === "success" && "border-emerald-200 bg-emerald-50 text-emerald-900",
            (!toast.tone || toast.tone === "info") && "border-line bg-panel text-ink"
          )}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => remove(toast.id)}
            className="focus-ring rounded p-0.5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
