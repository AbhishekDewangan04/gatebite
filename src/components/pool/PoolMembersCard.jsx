import { POOL_CAP, badgeOf, rupees } from "@/lib/rules";
import { panel } from "@/lib/ui";

export default function PoolMembersCard({ name, active, pooled, children }) {
  return (
    <section className={`${panel} rounded-[26px] p-6 lg:mt-3`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[24px] font-bold leading-none text-ink">{name}</h2>
        <span className="shrink-0 rounded-full border border-ink px-4 py-2 text-[13px] font-bold leading-none text-ink">
          {active.length} of 6 joined
        </span>
      </div>
      <div className="mt-3">
        {active.map((member) => (
          <div key={member.id} className="flex items-center gap-3 border-b border-hairline py-3.5">
            <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-charge text-[12px] font-bold uppercase text-charge-ink">
              {badgeOf(member.student, member.email)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16px] font-bold leading-tight text-ink">{member.student}</p>
              <p className="truncate text-[13px] text-ink-soft">
                {(member.items || []).map((item) => item.name).join(", ") || "No items yet"}
              </p>
            </div>
            <p className="shrink-0 text-[16px] font-bold text-ink">{rupees(member.total || 0)}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 h-[7px] w-full overflow-hidden rounded-full bg-hairline">
        <div className="h-full rounded-full bg-flag" style={{ width: `${Math.min(100, (pooled / POOL_CAP) * 100)}%` }} />
      </div>
      <div className="mt-2 flex items-center justify-between text-[13px] text-ink-soft">
        <span>Pool total {rupees(pooled)}</span>
        <span>Cap {rupees(POOL_CAP)}</span>
      </div>
      {children}
    </section>
  );
}