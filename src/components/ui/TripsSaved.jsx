import { tripsSaved } from "@/lib/rules";

export default function TripsSaved({ orders, current, className = "" }) {
  const total = tripsSaved(orders);
  return (
    <div className={`text-[13px] leading-relaxed text-ink-soft ${className}`}>
      {current ? (
        <p>
          <span className="font-bold text-ink">
            {current.member_count} orders, 1 rider trip
          </span>
        </p>
      ) : null}
      <p>
        <span className="font-bold text-ink">{total} rider trips saved in total</span>
        <span className="ml-2 rounded-full border border-hairline px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]">
          Estimate
        </span>
      </p>
    </div>
  );
}