import { gateLabel, isPoolOpen, perHead, rupees } from "@/lib/rules";
import { focusRing } from "@/lib/ui";

export default function DropCard({ drop, members, joined, onJoin, disabled, busy }) {
  const count = members.filter((member) => member.active).length;
  const open = isPoolOpen(drop, Date.now());
  const full = count >= 6;
  const needs = Math.max(0, 3 - count);
  const primary = !joined && open && !full && needs === 0;
  const label = busy
    ? "Joining…"
    : joined
      ? "Open pool"
      : !open
        ? drop.status === "collapsed"
          ? "Collapsed"
          : "Locked"
        : full
          ? "Full"
          : needs > 0
            ? `Needs ${needs} more to run`
            : "Join Drop →";

  return (
    <article className="flex h-full flex-col rounded-[26px] border border-hairline bg-panel p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-[12px] font-bold uppercase tracking-[0.14em] text-ink-soft">
          {gateLabel(drop.gate)}
        </p>
        <span className="shrink-0 rounded-full bg-charge px-4 py-2 text-[14px] font-bold leading-none text-charge-ink">
          {drop.slot}
        </span>
      </div>
      <h3 className="mt-7 truncate font-display text-[40px] uppercase leading-none text-ink">
        {drop.restaurant_name}
      </h3>
      <p className="mt-3 text-[14px] text-ink-soft">One restaurant per drop</p>
      <div className="mt-5 h-[6px] w-full overflow-hidden rounded-full bg-hairline">
        <div className="h-full rounded-full bg-flag" style={{ width: `${Math.min(100, (count / 6) * 100)}%` }} />
      </div>
      <div className="mt-3 flex items-center justify-between text-[14px] font-bold">
        <span className="text-ink">{count} of 6 joined</span>
        <span className="text-flag">{rupees(perHead(count))} each</span>
      </div>
      <button
        type="button"
        onClick={() => onJoin(drop)}
        aria-label={`${label} ${drop.restaurant_name} at ${drop.gate}`}
        disabled={disabled || busy || (!joined && (!open || full))}
        className={`mt-5 inline-flex w-full items-center justify-center rounded-full py-4 text-[14px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${focusRing} ${
          primary ? "bg-flag text-white hover:bg-flag/90" : "border border-ink text-ink hover:bg-ink/5"
        }`}
      >
        {label}
      </button>
    </article>
  );
}