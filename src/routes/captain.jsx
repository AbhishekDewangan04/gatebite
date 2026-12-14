import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import Guard from "@/components/site/Guard";
import Page from "@/components/ui/Page";
import Eyebrow from "@/components/ui/Eyebrow";
import Heading from "@/components/ui/Heading";
import { EmptyState } from "@/components/ui/States";
import { useData } from "@/lib/data";
import { useFbAuth } from "@/lib/fbAuth";
import McpTrace from "@/components/site/McpTrace";
import { lockPool, placeOrder } from "@/lib/actions";
import FeeSplitToggle from "@/components/captain/FeeSplitToggle";
import { MIN_MEMBERS, feeShares, gateLabel, rupees, rupees2 } from "@/lib/rules";
import { mcpMarks } from "@/lib/mcp";
import { focusRing, headingXl, panel } from "@/lib/ui";

export const Route = createFileRoute("/captain")({
  ssr: false,
  validateSearch: (search) => ({ drop: typeof search.drop === "string" ? search.drop : undefined }),
  head: () => ({
    meta: [
      { title: "Captain — Gatebite" },
      { name: "description", content: "The combined cart and bill for your pool, locked in two steps." },
    ],
  }),
  component: CaptainRoute,
});

const redBtn = `${focusRing} inline-flex w-full items-center justify-center rounded-full bg-flag px-6 py-4 text-[15px] font-bold text-white transition-colors hover:bg-flag/90 disabled:opacity-40`;

function CaptainRoute() {
  return (
    <Guard>
      <CaptainPage />
    </Guard>
  );
}

function BillRow({ label, children, strong = false }) {
  return (
    <div className="flex items-center justify-between border-b border-hairline py-3.5 text-[15px]">
      <span className={strong ? "font-bold text-ink" : "text-ink-soft"}>{label}</span>
      {children}
    </div>
  );
}

function CaptainPage() {
  const { drop: dropParam } = Route.useSearch();
  const { user } = useFbAuth();
  const data = useData();
  const navigate = useNavigate();
  const [stage, setStage] = useState("review");
  const [busy, setBusy] = useState(false);
  const [feeSplit, setFeeSplit] = useState("equal");

  const captained = data.drops.filter((drop) => drop.captain_email === user.email);
  const drop =
    (dropParam && data.dropById(dropParam)) ||
    captained.find((entry) => entry.status === "open" || entry.status === "locked") ||
    captained[0] ||
    data.myDrops(user.email)[0] ||
    data.drops.find((entry) => entry.gate === "Main gate" && entry.slot === "9:30 PM") ||
    data.drops[0];

  if (!drop) {
    return (
      <Page>
        <EmptyState
          title="No pool to captain"
          body="Join a drop and the captain tools open once you hold the seat."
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

  const members = data.membersOf(drop.id).filter((member) => member.active);
  const itemsTotal = members.reduce((sum, member) => sum + (Number(member.total) || 0), 0);
  const total = itemsTotal + 45;
  const shares = feeShares(members.map((member) => member.total), feeSplit);
  const isCaptain = drop.captain_email === user.email;
  const placed =
    drop.status === "placed" ||
    drop.status === "delivered" ||
    data.orders.some(
      (order) => order.drop_id === drop.id && (Number(order.run_id) || 1) === (Number(drop.run_id) || 1),
    );

  const handleLock = async () => {
    setBusy(true);
    const result = await data.run(() => lockPool(drop.id, user));
    setBusy(false);
    if (result.ok) {
      setStage("confirm");
      toast.success("Pool locked");
    }
  };

  const handlePlace = async () => {
    setBusy(true);
    const result = await data.run(() => placeOrder(drop.id, user, feeSplit));
    setBusy(false);
    if (result.ok) {
      toast.success("Order placed · cash on delivery");
      navigate({ to: "/tracking" });
    }
  };

  const confirming = stage === "confirm" || drop.status === "locked";
  const currentOrder =
    data.orders.find(
      (order) => order.drop_id === drop.id && (Number(order.run_id) || 1) === (Number(drop.run_id) || 1),
    ) || null;
  const marks = mcpMarks(drop, currentOrder);

  return (
    <Page className="pt-6">
      <McpTrace marks={marks} />

      <div className="mt-2 grid items-start gap-6 lg:grid-cols-[1.3fr_1fr] lg:gap-7">
        <div>
          <Eyebrow>Captain view</Eyebrow>
          <Heading className={`mt-4 ${headingXl}`}>
            Lock and
            <br />
            place the order
          </Heading>

          <section className={`${panel} mt-8 rounded-[26px] p-6 md:p-7`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[22px] font-bold text-ink">Combined cart · {drop.restaurant_name}</h2>
              <span className="shrink-0 rounded-full bg-charge px-4 py-2 text-[13px] font-bold leading-none text-charge-ink">
                {members.length} members
              </span>
            </div>
            <div className="mt-4">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between gap-3 border-b border-hairline py-3.5 last:border-0">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-bold text-ink">{member.student}</p>
                    <p className="mt-0.5 truncate text-[13px] text-ink-soft">
                      {(member.items || []).map((item) => `${item.name} ×${item.qty || 1}`).join(", ") || "No items"}
                    </p>
                  </div>
                  <p className="shrink-0 text-[15px] font-bold text-ink">{rupees(member.total || 0)}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className={`${panel} rounded-[26px] p-6 lg:mt-[52px]`}>
          <h2 className="text-[24px] font-bold leading-none text-ink">Bill</h2>
          <div className="mt-2">
            <BillRow label="Items">
              <span className="font-bold text-ink">{rupees(itemsTotal)}</span>
            </BillRow>
            <BillRow label="Delivery fee">
              <span className="font-bold text-ink">{rupees(35)}</span>
            </BillRow>
            <BillRow label="Platform fee">
              <span className="font-bold text-ink">{rupees(10)}</span>
            </BillRow>
            <BillRow label="Total" strong>
              <span className="text-[26px] font-bold leading-none text-flag">{rupees(total)}</span>
            </BillRow>
            <BillRow label="Payment">
              <span className="font-bold text-ink">Cash on delivery</span>
            </BillRow>
          </div>

          <FeeSplitToggle value={feeSplit} onChange={setFeeSplit} disabled={placed || !isCaptain} />
          <div className="mt-3">
            {members.map((member, index) => (
              <div key={member.id} className="flex items-center justify-between py-1.5 text-[14px]">
                <span className="text-ink-soft">{member.student} fee share</span>
                <span className="font-bold text-ink">{rupees2(shares[index])}</span>
              </div>
            ))}
          </div>

          {placed ? (
            <Link to="/tracking" aria-label="Order placed, track it" className={`${redBtn} mt-5`}>
              Order placed · track it
            </Link>
          ) : !isCaptain ? (
            <p className="mt-5 rounded-[18px] border border-dashed border-hairline px-4 py-4 text-[13px] leading-relaxed text-ink-soft">
              Only the captain can lock the pool and place the order. This is their view.
            </p>
          ) : (
            <>
              <div className="mt-5 rounded-[18px] bg-hairline/60 px-4 py-3.5">
                <p className="text-[15px] font-bold text-ink">{confirming ? "Step 2 of 2" : "Step 1 of 2"}</p>
                <p className="mt-1 text-[14px] leading-snug text-ink-soft">
                  {confirming
                    ? `The order fires once, for ${members.length} students at ${drop.restaurant_name}, paid in cash at ${gateLabel(drop.gate)}. No cancel after this.`
                    : "Locking closes the pool. To cancel after placing, call Swiggy customer care."}
                </p>
              </div>
              {confirming ? (
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handlePlace}
                    disabled={busy}
                    aria-label="Place the order"
                    className={redBtn}
                  >
                    {busy ? "Placing…" : `Place order · ${rupees(total)}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStage("review")}
                    aria-label="Back to the cart"
                    className={`${focusRing} inline-flex items-center justify-center rounded-full px-6 py-2 text-[13px] font-bold text-ink-soft hover:text-ink`}
                  >
                    Back to the cart
                  </button>
                </div>
              ) : (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={handleLock}
                    disabled={busy || members.length < MIN_MEMBERS || drop.status !== "open"}
                    aria-label="Lock the pool and continue"
                    className={redBtn}
                  >
                    {busy ? "Locking…" : "Lock pool and continue"}
                  </button>
                  {members.length < MIN_MEMBERS ? (
                    <p className="mt-2 text-center text-[12px] text-ink-soft">
                      A pool needs {MIN_MEMBERS} members to run.
                    </p>
                  ) : null}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </Page>
  );
}