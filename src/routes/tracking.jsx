import { useEffect, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { toast } from "sonner";
import Guard from "@/components/site/Guard";
import Page from "@/components/ui/Page";
import Eyebrow from "@/components/ui/Eyebrow";
import Heading from "@/components/ui/Heading";
import { EmptyState } from "@/components/ui/States";
import { useData } from "@/lib/data";
import { useFbAuth } from "@/lib/fbAuth";
import GateHandoff from "@/components/tracking/GateHandoff";
import McpTrace from "@/components/site/McpTrace";
import { advanceOrder } from "@/lib/actions";
import { rupees } from "@/lib/rules";
import { mcpMarks } from "@/lib/mcp";
import { focusRing, headingXl, panel } from "@/lib/ui";

export const Route = createFileRoute("/tracking")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Tracking — Gatebite" },
      { name: "description", content: "Follow your pooled order from the kitchen to the gate." },
    ],
  }),
  component: TrackingRoute,
});

const STEPS = ["Order confirmed", "Restaurant preparing", "Picked up", "Out for delivery", "Arrived at gate"];

function TrackingRoute() {
  return (
    <Guard>
      <TrackingPage />
    </Guard>
  );
}

function TrackingPage() {
  const data = useData();
  const { user } = useFbAuth();
  const order = data.lastOrder;
  const orderRef = useRef(order);

  useEffect(() => {
    orderRef.current = order;
  }, [order]);

  useEffect(() => {
    if (!order || order.status === "delivered") return;
    const timer = setInterval(async () => {
      const current = orderRef.current;
      if (!current || current.status === "delivered") return;
      const next = Math.min(4, (Number(current.tracking_step) || 0) + 1);
      await advanceOrder(current.id, next);
      await data.refetch();
    }, 6000);
    return () => clearInterval(timer);
  }, [order?.id, order?.status, data.refetch]);

  if (!order) {
    return (
      <Page>
        <EmptyState
          title="Nothing on the road"
          body="Place a pooled order as captain and the live steps show up here."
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

  const step = Math.min(4, Number(order.tracking_step) || 0);
  const delivered = order.status === "delivered" || step >= 4;
  const eta = delivered ? 0 : Math.max(0, (5 - step) * 6);
  const gate = String(order.gate || "").replace(/^./, (c) => c.toUpperCase());
  const marks = mcpMarks(null, order);

  return (
    <Page className="pt-6">
      <McpTrace marks={marks} />

      <div className="mt-2 grid items-start gap-6 lg:grid-cols-2 lg:gap-7">
        <div>
          <Eyebrow>Live tracking</Eyebrow>
          <Heading className={`mt-4 ${headingXl}`}>
            {delivered ? (
              "Delivered"
            ) : (
              <>
                Arriving at
                <br />
                {gate}
              </>
            )}
          </Heading>

          <section className={`${panel} mt-8 rounded-[26px] p-7`}>
            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink-soft">Estimated arrival</p>
            <p className="mt-3 font-display text-[clamp(64px,17vw,110px)] uppercase leading-none text-ink">{eta} min</p>
            <div className="mt-5 h-[7px] w-full overflow-hidden rounded-full bg-hairline">
              <div
                className="h-full rounded-full bg-flag transition-all duration-700"
                style={{ width: `${delivered ? 100 : ((step + 1) / 5) * 100}%` }}
              />
            </div>
            <div className="mt-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-charge text-[12px] font-bold text-charge-ink">
                  RK
                </span>
                <div>
                  <p className="text-[15px] font-bold leading-tight text-ink">Ravi K.</p>
                  <p className="text-[13px] text-ink-soft">Delivery partner</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toast("Calling Ravi K.")}
                aria-label="Call the delivery partner"
                className={`${focusRing} rounded-full border border-ink px-7 py-2.5 text-[14px] font-bold text-ink transition-colors hover:bg-ink/5`}
              >
                Call
              </button>
            </div>
          </section>
          {delivered ? <GateHandoff order={order} user={user} run={data.run} /> : null}
        </div>

        <section className={`${panel} relative overflow-hidden rounded-[26px] p-7 lg:mt-3`}>
          <span
            aria-hidden="true"
            className="absolute -right-[155px] -top-[155px] h-[310px] w-[310px] rounded-full bg-flag"
          />
          <h2 className="relative text-[24px] font-bold leading-none text-ink">Order progress</h2>
          <ol className="relative mt-5">
            {STEPS.map((label, index) => {
              const done = index < step || delivered;
              const current = index === step && !delivered;
              return (
                <li key={label} className="flex items-center gap-4 py-[13px]">
                  <span
                    className={`flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                      done || current ? "bg-charge text-charge-ink" : "border-2 border-hairline text-ink-soft"
                    }`}
                  >
                    {done ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : index + 1}
                  </span>
                  <div>
                    <p className={`text-[17px] font-bold leading-tight ${done || current ? "text-ink" : "text-ink-soft"}`}>
                      {label}
                    </p>
                    {current ? <p className="text-[13px] text-ink-soft">In progress</p> : null}
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="relative mt-5 flex items-center justify-between gap-3 text-[15px]">
            <span className="text-ink-soft">Order from {order.restaurant_name}</span>
            <span className="font-bold text-ink">
              {order.member_count} members · {rupees(order.total)}
            </span>
          </div>
          {delivered ? (
            <Link
              to="/receipt"
              aria-label="View receipt"
              className={`${focusRing} relative mt-5 inline-flex w-full items-center justify-center rounded-full bg-flag px-6 py-3.5 text-[14px] font-bold text-white`}
            >
              View receipt
            </Link>
          ) : null}
        </section>
      </div>
    </Page>
  );
}