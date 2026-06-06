import { AlertTriangle, XCircle, Info } from "lucide-react";

type ErrorSeverity = "error" | "warning" | "info";

interface ErrorAlertProps {
  message: string;
  severity?: ErrorSeverity;
  onRetry?: () => void;
}

const severityConfig: Record<
  ErrorSeverity,
  { icon: typeof AlertTriangle; bg: string; border: string; text: string }
> = {
  error: {
    icon: XCircle,
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
  },
  warning: {
    icon: AlertTriangle,
    bg: "bg-yellow-50",
    border: "border-yellow-200",
    text: "text-yellow-700",
  },
  info: {
    icon: Info,
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
  },
};

export function ErrorAlert({
  message,
  severity = "error",
  onRetry,
}: ErrorAlertProps) {
  const config = severityConfig[severity];
  const Icon = config.icon;

  return (
    <div
      className={`rounded-md border ${config.bg} ${config.border} p-4 flex items-start gap-3`}
    >
      <Icon className={`w-5 h-5 ${config.text} flex-shrink-0 mt-0.5`} />
      <div className="flex-1">
        <p className={`text-sm ${config.text}`}>{message}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className={`mt-2 text-sm font-medium underline ${config.text} hover:opacity-80`}
          >
            重试
          </button>
        )}
      </div>
    </div>
  );
}
