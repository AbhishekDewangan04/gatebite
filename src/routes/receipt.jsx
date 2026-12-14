import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { toast } from "sonner";
import Guard from "@/components/site/Guard";
import Page from "@/components/ui/Page";
import Eyebrow from "@/components/ui/Eyebrow";
import Heading from "@/components/ui/Heading";
import { EmptyState } from "@/components/ui/States";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useData } from "@/lib/data";
import { useFbAuth } from "@/lib/fbAuth";
import { rateOrder, reorderLast } from "@/lib/actions";
import TripsSaved from "@/components/ui/TripsSaved";
import { SOLO_FEE, feeShares, rupees, rupees2 } from "@/lib/rules";
import { focusRing, headingXl, panel } from "@/lib/ui";

export const Route = createFileRoute("/receipt")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Receipt — Gatebite" },
      { name: "description", content: "Your share of the pooled bill, what you saved against a solo delivery, and a rating." },
    ],
  }),
  component: ReceiptRoute,
});

function ReceiptRoute() {
  return (
    <Guard>
      <ReceiptPage />
    </Guard>
  );
}

function Row({ label, value, soft = false }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-hairline py-3.5 text-[15px]">
      <span className={soft ? "text-ink-soft" : "text-ink"}>{label}</span>
      <span className="font-bold text-ink">{value}</span>
    </div>
  );
}

function ReceiptPage() {
  const { user } = useFbAuth();
  const data = useData();
  const navigate = useNavigate();
  const order = data.lastOrder;
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(order?.rating || 0);
  const [busy, setBusy] = useState(false);

  if (!order) {
    return (
      <Page>
        <EmptyState
          title="No receipt yet"
          body="Your first pooled bill lands here the moment a drop is delivered."
          action={
            <Link
              to="/drops"
              aria-label="Browse drops"
              className={`${focusRing} rounded-full bg-flag px-6 py-3 text-[14px] font-bold text-white`}
            >
              Browse drops
            </Link>
          }
        />
      </Page>
    );
  }

  const share = (order.shares || []).find((entry) => entry.email === user.email);
  const members = Math.max(1, order.member_count || 1);
  const byValue = order.fee_split === "value";
  const allShares = feeShares((order.shares || []).map((entry) => entry.items_total), order.fee_split, 1);
  const myIndex = (order.shares || []).findIndex((entry) => entry.email === user.email);
  const ratio = byValue && myIndex >= 0 ? allShares[myIndex] : 1 / members;
  const feeShare = 35 * ratio;
  const platformShare = 10 * ratio;
  const myItems = share?.items || [];
  const myItemsTotal = share?.items_total || 0;
  const saved = SOLO_FEE - feeShare - platformShare;

  const submitRating = async (value) => {
    if (!value) return;
    setRating(value);
    setBusy(true);
    const result = await data.run(() => rateOrder(order.id, value));
    setBusy(false);
    if (result.ok) {
      setOpen(false);
      toast.success("Rating saved");
    }
  };

  const handleReorder = async () => {
    setBusy(true);
    const result = await data.run(() => reorderLast(user, data.orders, data.drops));
    setBusy(false);
    if (result.ok && result.result) {
      toast.success(`Reordered at ${result.result.restaurant_name}`);
      navigate({ to: "/pool", search: { drop: result.result.id } });
    }
  };

  return (
    <Page className="pt-6">
      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-7">
        <div>
          <Eyebrow>Receipt</Eyebrow>
          <Heading className={`mt-4 ${headingXl}`}>
            Delivered
            <br />
            and saved
          </Heading>

          <section className="mt-8 rounded-[26px] bg-charge p-6 text-charge-ink">
            <p className="text-[12px] font-bold uppercase tracking-[0.16em]">You saved</p>
            <p className="mt-2 font-display text-[clamp(72px,20vw,130px)] leading-none">{rupees2(saved)}</p>
            <p className="mt-3 text-[14px] font-bold">
              Solo fee {rupees(SOLO_FEE)} versus your pool share {rupees2(feeShare + platformShare)}
            </p>
          </section>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleReorder}
              disabled={busy}
              aria-label="Reorder last drop"
              className={`${focusRing} inline-flex items-center justify-center rounded-full bg-flag px-7 py-3.5 text-[14px] font-bold text-white transition-colors hover:bg-flag/90 disabled:opacity-40`}
            >
              Reorder last drop
            </button>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <button
                  type="button"
                  aria-label="Rate delivery"
                  className={`${focusRing} inline-flex items-center justify-center rounded-full border border-ink px-7 py-3.5 text-[14px] font-bold text-ink transition-colors hover:bg-ink/5`}
                >
                  Rate delivery
                </button>
              </DialogTrigger>
              <DialogContent className="rounded-[24px] border-hairline bg-panel sm:max-w-[380px]">
                <DialogHeader>
                  <DialogTitle className="font-display text-[24px] uppercase leading-none text-ink">
                    Rate delivery
                  </DialogTitle>
                  <DialogDescription className="text-[13px] text-ink-soft">
                    Saved on this order for {order.restaurant_name}.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex items-center gap-2 py-2" role="group" aria-label="Delivery rating">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-label={`${value} star${value === 1 ? "" : "s"}`}
                      aria-pressed={rating === value}
                      disabled={busy}
                      onClick={() => submitRating(value)}
                      className={`${focusRing} rounded-full p-1 transition-transform hover:scale-110`}
                    >
                      <Star
                        size={26}
                        aria-hidden="true"
                        className={value <= rating ? "fill-flag text-flag" : "text-hairline"}
                      />
                    </button>
                  ))}
                </div>
                <p className="text-[13px] text-ink-soft">{busy ? "Saving…" : "Tap a star to save."}</p>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <section className={`${panel} rounded-[26px] p-7 lg:mt-3`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[24px] font-bold leading-none text-ink">
              {order.restaurant_name} · {order.gate}
            </h2>
            <span className="shrink-0 rounded-full border border-ink px-4 py-2 text-[13px] font-bold leading-none text-ink">
              {order.slot}
            </span>
          </div>
          <div className="mt-3">
            {myItems.length ? (
              myItems.map((item) => <Row key={item.name} label={item.name} value={rupees(item.price * (item.qty || 1))} />)
            ) : (
              <Row label="Pooled items from the gate" value={rupees(myItemsTotal)} />
            )}
            <Row label={byValue ? "Delivery fee share (by order value)" : `Delivery fee share (₹35 ÷ ${members})`} value={rupees2(feeShare)} soft />
            <Row label={byValue ? "Platform fee share (by order value)" : `Platform fee share (₹10 ÷ ${members})`} value={rupees2(platformShare)} soft />
            <div className="flex items-center justify-between pt-4">
              <span className="text-[15px] font-bold text-ink">Paid on delivery</span>
              <span className="text-[26px] font-bold leading-none text-flag">
                {rupees2(myItemsTotal + feeShare + platformShare)}
              </span>
            </div>
          </div>
          <TripsSaved className="mt-5" orders={data.orders} current={order} />
          {order.next_captain_name ? (
            <p className="mt-2 text-[12px] font-bold text-ink-soft">Next captain: {order.next_captain_name}</p>
          ) : null}
          {order.rating ? (
            <p className="mt-5 flex items-center gap-1.5 text-[12px] font-bold text-ink-soft">
              <Star size={12} className="fill-flag text-flag" aria-hidden="true" /> Rated {order.rating}/5
            </p>
          ) : null}
        </section>
      </div>
    </Page>
  );
}