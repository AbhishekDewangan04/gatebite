import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import Guard from "@/components/site/Guard";
import Page from "@/components/ui/Page";
import Eyebrow from "@/components/ui/Eyebrow";
import Heading from "@/components/ui/Heading";
import { EmptyState } from "@/components/ui/States";
import PickCard from "@/components/assistant/PickCard";
import PoolSummary from "@/components/assistant/PoolSummary";
import { useData } from "@/lib/data";
import { useFbAuth } from "@/lib/fbAuth";
import { matchesDiet, useDiet } from "@/lib/diet";
import { addItem, toggleFavourite } from "@/lib/actions";
import { SOLO_FEE, itemTotal, perHead, rupees, rupees2 } from "@/lib/rules";
import { focusRing, headingXl, panel } from "@/lib/ui";

export const Route = createFileRoute("/assistant")({
  ssr: false,
  validateSearch: (search) => ({ drop: typeof search.drop === "string" ? search.drop : undefined }),
  head: () => ({
    meta: [
      { title: "Assistant — Gatebite" },
      { name: "description", content: "Suggestions from tonight's menu that fit your budget, diet and open restaurants." },
    ],
  }),
  component: AssistantRoute,
});

const BUDGETS = [100, 150, 200, 250];
const WORDS = ["No", "One", "Two", "Three"];

function AssistantRoute() {
  return (
    <Guard>
      <AssistantPage />
    </Guard>
  );
}

function FilterChip({ on, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={typeof children === "string" ? children : undefined}
      className={`${focusRing} rounded-full border px-4 py-2 text-[13px] font-bold transition-colors ${
        on ? "border-ink text-ink hover:bg-ink/5" : "border-hairline text-ink-soft hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}

function AssistantPage() {
  const { drop: dropParam } = Route.useSearch();
  const { user } = useFbAuth();
  const data = useData();
  const [diet] = useDiet();
  const [budget, setBudget] = useState(150);
  const [vegOnly, setVegOnly] = useState(true);
  const [openOnly, setOpenOnly] = useState(true);
  const [busyId, setBusyId] = useState("");

  const mineDrops = data.myDrops(user.email);
  const drop =
    (dropParam && data.dropById(dropParam)) ||
    mineDrops.find((entry) => entry.status === "open") ||
    mineDrops[0] ||
    data.drops.find((entry) => entry.gate === "Main gate" && entry.slot === "9:30 PM") ||
    data.drops[0];

  const members = drop ? data.membersOf(drop.id).filter((member) => member.active) : [];
  const mine = drop ? data.myMembership(drop.id) : null;
  const restaurant = drop ? data.restaurantOf(drop.restaurant_id) : null;
  const fee = perHead(members.length);
  const saved = SOLO_FEE - fee;

  const picks = useMemo(() => {
    if (!drop || !restaurant) return [];
    return data
      .menuOf(drop.restaurant_id)
      .filter((item) => matchesDiet(item, diet))
      .filter((item) => (vegOnly ? item.diet === "veg" : true))
      .filter((item) => (openOnly ? restaurant.open : true))
      .filter((item) => item.price <= budget)
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, 3);
  }, [data, drop, restaurant, diet, vegOnly, openOnly, budget]);

  if (!drop || !restaurant) {
    return (
      <Page>
        <EmptyState
          title="No drop to plan"
          body="Join a drop first and the assistant will build your bag."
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

  const handleAdd = async (item) => {
    setBusyId(item.id);
    const result = await data.run(() => addItem(drop.id, user, item));
    setBusyId("");
    if (result.ok) toast.success(`${item.name} added to the pool`);
  };

  const handleFavourite = async (item) => {
    const result = await data.run(() => toggleFavourite(user, item, drop.restaurant_id));
    if (result.ok) toast(result.result ? "Saved to favourites" : "Removed from favourites");
  };

  const favourites = data.myFavourites;
  const myItems = mine?.items || [];
  const myTotal = itemTotal(myItems);
  const query = `${vegOnly ? "Veg, under" : "Under"} ${rupees(budget)}, something filling`;
  const nextBudget = () => setBudget(BUDGETS[(BUDGETS.indexOf(budget) + 1) % BUDGETS.length] || BUDGETS[0]);

  return (
    <Page className="pt-6">
      <div className="grid items-start gap-6 lg:grid-cols-[1.8fr_1fr] lg:gap-7">
        <div>
          <Eyebrow>Order assistant</Eyebrow>
          <Heading dot={false} className={`mt-4 ${headingXl}`}>
            What are you
            <br />
            craving tonight
            <span aria-hidden="true" className="text-flag">
              ?
            </span>
          </Heading>

          <div className="mt-8 flex justify-end">
            <p className="rounded-[22px] bg-charge px-6 py-3.5 text-[16px] font-bold text-charge-ink">{query}</p>
          </div>

          <div className={`${panel} mt-4 rounded-[26px] px-6 py-5`}>
            <p className="text-[16px] leading-relaxed text-ink">
              {picks.length ? (
                <>
                  {WORDS[picks.length]} {vegOnly ? "veg " : ""}pick{picks.length === 1 ? "" : "s"} from{" "}
                  {restaurant.name}, all under your budget. Joining the pool brings your delivery fee down from{" "}
                  <strong>{rupees(SOLO_FEE)}</strong> to <strong>{rupees2(fee)}</strong>, so you save{" "}
                  <strong className="text-flag">{rupees2(saved)}</strong>.
                </>
              ) : (
                `Nothing on ${restaurant.name} matches that yet. Raise the budget or turn off veg.`
              )}
            </p>
          </div>

          {picks.length ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {picks.map((item) => (
                <PickCard
                  key={item.id}
                  item={item}
                  busy={busyId === item.id}
                  favourite={favourites.some((entry) => entry.item_name === item.name)}
                  onAdd={handleAdd}
                  onFavourite={handleFavourite}
                />
              ))}
            </div>
          ) : null}
        </div>

        <PoolSummary
          dropId={drop.id}
          items={myItems}
          fee={fee}
          total={myTotal + fee}
          chips={
            <>
              <FilterChip on onClick={nextBudget}>
                Budget {rupees(budget)}
              </FilterChip>
              <FilterChip on={vegOnly} onClick={() => setVegOnly((value) => !value)}>
                Veg
              </FilterChip>
              <FilterChip on={openOnly} onClick={() => setOpenOnly((value) => !value)}>
                Open now
              </FilterChip>
            </>
          }
        />
      </div>
    </Page>
  );
}