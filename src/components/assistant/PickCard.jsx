import { Heart } from "lucide-react";
import { BowlMark } from "@/components/home/Bowl";
import { rupees } from "@/lib/rules";
import { focusRing, panel } from "@/lib/ui";

const dietLabel = (diet) => (diet === "nonveg" ? "Non-veg" : diet === "egg" ? "Egg" : "Veg");

export default function PickCard({ item, busy, favourite, onAdd, onFavourite }) {
  return (
    <article className={`${panel} rounded-[26px] p-4`}>
      <div className="relative flex h-[112px] items-center justify-center rounded-[16px] bg-flag">
        <BowlMark className="h-[92px] w-auto" />
        <button
          type="button"
          onClick={() => onFavourite(item)}
          aria-label={`Favourite ${item.name}`}
          aria-pressed={favourite}
          className={`${focusRing} absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-panel text-ink`}
        >
          <Heart size={14} aria-hidden="true" className={favourite ? "fill-flag text-flag" : ""} />
        </button>
      </div>
      <h3 className="mt-4 text-[17px] font-bold leading-tight text-ink">{item.name}</h3>
      <p className="mt-1 text-[13px] text-ink-soft">
        {dietLabel(item.diet)} · {item.rating}
      </p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-[17px] font-bold text-ink">{rupees(item.price)}</span>
        <button
          type="button"
          onClick={() => onAdd(item)}
          disabled={busy}
          aria-label={`Add ${item.name} to the pool`}
          className={`${focusRing} rounded-full bg-flag px-5 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-flag/90 disabled:opacity-40`}
        >
          {busy ? "Adding…" : "Add to pool"}
        </button>
      </div>
    </article>
  );
}