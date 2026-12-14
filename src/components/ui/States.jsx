import { AlertTriangle, RefreshCw } from "lucide-react";
import { focusRing } from "@/lib/ui";

export function Skeleton({ className = "" }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-[22px] bg-hairline/60 ${className}`} />;
}

export function EmptyState({ title, body, action, icon: Icon }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[22px] border border-dashed border-hairline px-6 py-14 text-center">
      {Icon ? (
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-charge/25 text-ink">
          <Icon size={20} aria-hidden="true" />
        </span>
      ) : null}
      <p className="font-display text-[22px] uppercase leading-none text-ink">{title}</p>
      {body ? <p className="mt-2 max-w-[380px] text-[14px] leading-relaxed text-ink-soft">{body}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title = "Something went wrong", body, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[22px] border border-flag/40 bg-panel px-6 py-14 text-center"
    >
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-flag/10 text-flag">
        <AlertTriangle size={20} aria-hidden="true" />
      </span>
      <p className="font-display text-[22px] uppercase leading-none text-ink">{title}</p>
      {body ? <p className="mt-2 max-w-[380px] text-[14px] leading-relaxed text-ink-soft">{body}</p> : null}
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          aria-label="Try again"
          className={`mt-6 inline-flex items-center gap-2 rounded-full border border-ink px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-ink hover:text-paper ${focusRing}`}
        >
          <RefreshCw size={13} aria-hidden="true" /> Try again
        </button>
      ) : null}
    </div>
  );
}