import { toast } from "sonner";
import { collectOrder } from "@/lib/actions";
import { pickupCode } from "@/lib/rules";
import { focusRing, panel } from "@/lib/ui";

export default function GateHandoff({ order, user, run }) {
  const shares = order.shares || [];
  const mine = shares.find((share) => share.email === user.email);
  const collected = order.collected || [];
  const real = shares.filter((share) => share.email);
  const done = real.filter((share) => collected.includes(share.email)).length;
  const hasCollected = collected.includes(user.email);

  const handleCollect = async () => {
    const result = await run(() => collectOrder(order.id, user));
    if (result.ok) toast.success("Marked as collected");
  };

  return (
    <section className={`${panel} mt-5 rounded-[26px] p-6`} aria-label="Gate handoff">
      <h2 className="text-[20px] font-bold leading-none text-ink">Gate handoff</h2>
      {order.complete ? (
        <p className="mt-3 text-[15px] font-bold text-ink">Pool complete. Everyone has collected.</p>
      ) : (
        <p className="mt-3 text-[14px] text-ink-soft">
          {done} of {real.length} collected. Show your code to the rider.
        </p>
      )}
      {mine ? (
        <div className="mt-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink-soft">Your pickup code</p>
            <p className="mt-1 font-display text-[48px] leading-none tracking-[0.08em] text-ink">
              {pickupCode(order.id, user.email)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCollect}
            disabled={hasCollected}
            aria-label="Mark my order as collected"
            className={`${focusRing} rounded-full bg-flag px-6 py-3 text-[14px] font-bold text-white disabled:opacity-40`}
          >
            Collected
          </button>
        </div>
      ) : null}
    </section>
  );
}