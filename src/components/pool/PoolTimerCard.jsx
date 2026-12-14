import { badgeOf, rupees2 } from "@/lib/rules";
import { panel } from "@/lib/ui";

export default function PoolTimerCard({ label, time, seats, count, fee }) {
  return (
    <section className={`${panel} mt-8 rounded-[26px] p-6 md:p-7`}>
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink-soft">{label}</p>
      <p className="mt-2 font-display text-[84px] leading-[0.95] tabular-nums text-ink sm:text-[104px]">{time}</p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {seats.map((seat) =>
          seat.active ? (
            <span
              key={seat.id}
              className="flex h-[36px] w-[36px] items-center justify-center rounded-full bg-charge text-[12px] font-bold uppercase text-charge-ink"
            >
              {badgeOf(seat.student, seat.email)}
            </span>
          ) : (
            <span
              key={seat.id}
              className="flex h-[36px] w-[36px] items-center justify-center rounded-full border border-dashed border-hairline text-[13px] font-bold text-ink-soft"
            >
              +
            </span>
          ),
        )}
      </div>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[15px] text-ink-soft">Delivery + platform fee, split {count} ways</p>
        <p className="whitespace-nowrap text-[26px] font-bold leading-none text-flag">{rupees2(fee)} each</p>
      </div>
    </section>
  );
}