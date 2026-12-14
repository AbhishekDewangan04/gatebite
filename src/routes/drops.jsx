import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Play, Search } from "lucide-react";
import Guard from "@/components/site/Guard";
import Page from "@/components/ui/Page";
import Eyebrow from "@/components/ui/Eyebrow";
import Heading from "@/components/ui/Heading";
import Chip from "@/components/ui/Chip";
import DropCard from "@/components/drops/DropCard";
import { EmptyState } from "@/components/ui/States";
import { useData } from "@/lib/data";
import { useFbAuth } from "@/lib/fbAuth";
import { joinDrop } from "@/lib/actions";
import { DROPS } from "@/lib/seed";
import { focusRing, headingXl } from "@/lib/ui";

export const Route = createFileRoute("/drops")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Tonight's drops — Gatebite" },
      { name: "description", content: "Scheduled hostel drops at every gate. Join a pool and split the delivery fee." },
    ],
  }),
  component: DropsRoute,
});

const GATES = [
  { value: "all", label: "All gates" },
  { value: "Main gate", label: "Main gate" },
  { value: "Block B", label: "Block B" },
];

function DropsRoute() {
  return (
    <Guard>
      <DropsPage />
    </Guard>
  );
}

function DropsPage() {
  const { user } = useFbAuth();
  const { drops, membersOf, restaurantOf, menuOf, demoRunning, startDemo, resetSeed, run, myMembership } = useData();
  const [gate, setGate] = useState("all");
  const [vegOnly, setVegOnly] = useState(false);
  const [under, setUnder] = useState(false);
  const [joiningId, setJoiningId] = useState("");
  const navigate = useNavigate();

  const cards = useMemo(() => {
    const order = (drop) => {
      const index = DROPS.findIndex((entry) => entry.gate === drop.gate && entry.slot === drop.slot);
      return index === -1 ? DROPS.length : index;
    };
    return drops
      .map((drop) => ({ drop, members: membersOf(drop.id), restaurant: restaurantOf(drop.restaurant_id) }))
      .filter(({ drop, restaurant }) => {
        if (gate && gate !== "all" && drop.gate !== gate) return false;
        if (vegOnly && restaurant?.diet !== "veg" && !menuOf(drop.restaurant_id).some((item) => item.diet === "veg"))
          return false;
        if (under && (restaurant?.avg_price || 0) > 250) return false;
        return true;
      })
      .sort((a, b) => order(a.drop) - order(b.drop));
  }, [drops, membersOf, restaurantOf, menuOf, gate, vegOnly, under]);

  const handleJoin = async (drop) => {
    if (myMembership(drop.id)) {
      navigate({ to: "/pool", search: { drop: drop.id } });
      return;
    }
    setJoiningId(drop.id);
    const result = await run(() => joinDrop(drop.id, user));
    setJoiningId("");
    if (result.ok) navigate({ to: "/pool", search: { drop: drop.id } });
  };

  const handleDemo = async () => {
    const result = await startDemo();
    if (result.ok && result.drop) navigate({ to: "/drops" });
  };

  const handleReset = async () => {
    await resetSeed();
  };

  return (
    <Page className="pt-6">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Eyebrow>Tonight</Eyebrow>
          <Heading className={`mt-4 ${headingXl}`}>Pick your drop</Heading>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleDemo}
            disabled={demoRunning}
            aria-label="Run the demo"
            className={`inline-flex items-center gap-2 rounded-full border border-hairline px-4 py-2 text-[12px] font-bold text-ink-soft transition-colors hover:border-ink hover:text-ink disabled:opacity-40 ${focusRing}`}
          >
            <Play size={11} aria-hidden="true" /> {demoRunning ? "Running" : "Run demo"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={demoRunning}
            aria-label="Reset the seed state"
            className={`inline-flex items-center rounded-full px-3 py-2 text-[12px] font-bold text-ink-soft transition-colors hover:text-ink disabled:opacity-40 ${focusRing}`}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-2.5">
        {GATES.map((entry) => (
          <Chip key={entry.value} active={gate === entry.value} onClick={() => setGate(entry.value)}>
            {entry.label}
          </Chip>
        ))}
        <Chip active={vegOnly} onClick={() => setVegOnly((value) => !value)}>
          Veg only
        </Chip>
        <Chip active={under} onClick={() => setUnder((value) => !value)}>
          Under ₹250
        </Chip>
      </div>

      {cards.length ? (
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {cards.map(({ drop, members }) => (
            <DropCard
              key={drop.id}
              drop={drop}
              members={members}
              joined={Boolean(myMembership(drop.id))}
              onJoin={handleJoin}
              busy={joiningId === drop.id}
              disabled={demoRunning}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            icon={Search}
            title="No drops match"
            body="Clear a filter or pick another gate. New drops open every evening."
          />
        </div>
      )}
    </Page>
  );
}