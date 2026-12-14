import { Link } from "@tanstack/react-router";
import { rupees, rupees2 } from "@/lib/rules";
import { focusRing, panel } from "@/lib/ui";

function Row({ label, value, strong = false, red = false }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-hairline py-3 text-[15px]">
      <span className={strong ? "font-bold text-ink" : "text-ink"}>{label}</span>
      <span className={`font-bold ${red ? "text-flag" : "text-ink"}`}>{value}</span>
    </div>
  );
}

export default function PoolSummary({ dropId, items, fee, total, chips }) {
  return (
    <aside className={`${panel} rounded-[26px] p-6 lg:mt-3`}>
      <h2 className="text-[24px] font-bold leading-none text-ink">Your pool</h2>
      <div className="mt-2">
        {items.length ? (
          items.map((item) => (
            <Row key={item.name} label={item.name} value={rupees(item.price * (item.qty || 1))} />
          ))
        ) : (
          <p className="border-b border-hairline py-3 text-[14px] text-ink-soft">Nothing added yet.</p>
        )}
        <Row label="Delivery share" value={rupees2(fee)} />
        <Row label="You pay on delivery" value={rupees2(total)} strong red />
      </div>
      {items.length ? (
        <Link
          to="/pool"
          search={{ drop: dropId }}
          aria-label="Confirm my items"
          className={`${focusRing} mt-4 inline-flex w-full items-center justify-center rounded-full bg-flag px-6 py-4 text-[15px] font-bold text-white transition-colors hover:bg-flag/90`}
        >
          Confirm my items
        </Link>
      ) : (
        <span className="mt-4 inline-flex w-full cursor-not-allowed items-center justify-center rounded-full bg-flag px-6 py-4 text-[15px] font-bold text-white opacity-40">
          Confirm my items
        </span>
      )}
      <div className="mt-4 flex flex-wrap gap-2.5">{chips}</div>
    </aside>
  );
}