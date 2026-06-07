"use client";

type AlertItem = string | { type?: string; message?: string } | unknown;

interface AlertBannerProps {
  alerts: AlertItem[];
}

function resolveText(alert: AlertItem): string {
  if (typeof alert === "string") return alert;
  if (alert && typeof alert === "object") {
    const obj = alert as Record<string, unknown>;
    if (typeof obj.message === "string") return obj.message;
    if (typeof obj.type === "string") return obj.type;
    return JSON.stringify(alert);
  }
  return String(alert);
}

export default function AlertBanner({ alerts }: AlertBannerProps) {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="space-y-2 mb-4 fade-in">
      {alerts.map((alert, i) => (
        <div
          key={i}
          className="flex items-start gap-3 px-4 py-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-800"
        >
          <svg
            className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <p className="text-sm leading-relaxed">{resolveText(alert)}</p>
        </div>
      ))}
    </div>
  );
}
