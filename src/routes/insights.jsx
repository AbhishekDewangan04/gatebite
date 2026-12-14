import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import Guard from "@/components/site/Guard";
import Page from "@/components/ui/Page";
import Eyebrow from "@/components/ui/Eyebrow";
import Heading from "@/components/ui/Heading";
import { useData } from "@/lib/data";
import TripsSaved from "@/components/ui/TripsSaved";
import { SOLO_FEE, perHead, rupees } from "@/lib/rules";
import { headingXl, panel } from "@/lib/ui";

export const Route = createFileRoute("/insights")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Ops insights — Gatebite" },
      { name: "description", content: "Drops tonight, pooled fees, orders by slot and the eight week projection." },
    ],
  }),
  component: InsightsRoute,
});

const SCENARIOS = [
  { name: "Conservative", users: "400", orders: "1.0", saved: "45" },
  { name: "Expected", users: "800", orders: "1.5", saved: "52" },
  { name: "Optimistic", users: "1,200", orders: "2.0", saved: "58" },
];

const SLOTS = [
  { label: "8 PM", count: 3 },
  { label: "9 PM", count: 6 },
  { label: "9:30", count: 9 },
  { label: "10:30", count: 5 },
  { label: "11:30", count: 4 },
];

const toNumber = (value) => Number(String(value).replace(/,/g, "")) || 0;

const cellInput =
  "w-full rounded-md border border-transparent bg-transparent px-1 py-1 text-[14px] text-ink outline-none hover:border-hairline focus-visible:border-ink";

function InsightsRoute() {
  return (
    <Guard>
      <InsightsPage />
    </Guard>
  );
}

function InsightsPage() {
  const { drops, membersOf, members, orders } = useData();
  const [rows, setRows] = useState(SCENARIOS);

  const counts = drops
    .map((drop) => membersOf(drop.id).filter((member) => member.active).length)
    .filter((count) => count >= 3);
  const avgMembers = counts.length ? counts.reduce((sum, count) => sum + count, 0) / counts.length : 0;
  const avgFee = perHead(Math.round(avgMembers) || 1);
  const students = Math.max(24, members.filter((member) => member.active).length);
  const max = Math.max(...SLOTS.map((slot) => slot.count));

  const stats = [
    { label: "Drops tonight", value: String(drops.length) },
    { label: "Avg fee, pooled", value: rupees(avgFee) },
    { label: "Avg fee, solo", value: rupees(SOLO_FEE) },
    { label: "Students pooled", value: String(students) },
  ];

  const update = (index, key, value) => {
    setRows((current) => current.map((row, position) => (position === index ? { ...row, [key]: value } : row)));
  };

  return (
    <Page className="pt-6">
      <Eyebrow>Ops dashboard</Eyebrow>
      <Heading className={`mt-4 ${headingXl}`}>Pilot insights</Heading>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className={`${panel} rounded-[26px] px-6 py-6`}>
            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink-soft">{stat.label}</p>
            <p className="mt-3 font-display text-[72px] leading-none text-ink">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[2fr_3fr]">
        <section className={`${panel} rounded-[26px] p-6 md:p-7`}>
          <h2 className="text-[22px] font-bold leading-none text-ink">Orders by slot</h2>
          <div className="mt-6 flex h-[170px] items-end gap-3">
            {SLOTS.map((slot) => (
              <div
                key={slot.label}
                className="flex-1 rounded-t-[12px] bg-flag"
                style={{ height: `${(slot.count / max) * 100}%` }}
              />
            ))}
          </div>
          <div className="mt-3 flex gap-3">
            {SLOTS.map((slot) => (
              <span key={slot.label} className="flex-1 text-center text-[13px] text-ink-soft">
                {slot.label}
              </span>
            ))}
          </div>
        </section>

        <section className={`${panel} rounded-[26px] p-6 md:p-7`}>
          <h2 className="text-[22px] font-bold leading-none text-ink">8-week savings projection</h2>
          <div className="overflow-x-auto">
            <table className="mt-5 w-full min-w-[560px] text-left">
              <thead>
                <tr className="border-b border-hairline text-[13px] text-ink-soft">
                  <th scope="col" className="py-3 pr-3 font-bold">Scenario</th>
                  <th scope="col" className="px-2 py-3 font-bold">Users</th>
                  <th scope="col" className="px-2 py-3 font-bold">Orders/wk</th>
                  <th scope="col" className="px-2 py-3 font-bold">Saved/order</th>
                  <th scope="col" className="py-3 pl-2 font-bold">Total saved</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const total = toNumber(row.users) * toNumber(row.orders) * 8 * toNumber(row.saved);
                  return (
                    <tr key={row.name} className="border-b border-hairline">
                      <th scope="row" className="py-3.5 pr-3 text-[15px] font-bold text-ink">{row.name}</th>
                      <td className="px-2 py-2.5">
                        <input
                          inputMode="numeric"
                          value={row.users}
                          onChange={(event) => update(index, "users", event.target.value)}
                          aria-label={`${row.name} users`}
                          className={`${cellInput} w-[80px]`}
                        />
                      </td>
                      <td className="px-2 py-2.5">
                        <input
                          inputMode="decimal"
                          value={row.orders}
                          onChange={(event) => update(index, "orders", event.target.value)}
                          aria-label={`${row.name} orders per week`}
                          className={`${cellInput} w-[64px]`}
                        />
                      </td>
                      <td className="px-2 py-2.5">
                        <span className="flex items-center text-[14px] text-ink">
                          ₹
                          <input
                            inputMode="numeric"
                            value={row.saved}
                            onChange={(event) => update(index, "saved", event.target.value)}
                            aria-label={`${row.name} saved per order`}
                            className={`${cellInput} w-[56px]`}
                          />
                        </span>
                      </td>
                      <td className="py-2.5 pl-2 text-[15px] font-bold text-flag">
                        ₹{(total / 100000).toFixed(2)} L
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[13px] text-ink-soft">Editable pilot assumptions. Sample figures.</p>
          <TripsSaved className="mt-3" orders={orders} current={orders[0]} />
        </section>
      </div>
    </Page>
  );
}