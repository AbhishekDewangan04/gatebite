import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check, Clock } from "lucide-react";
import { toast } from "sonner";
import Guard from "@/components/site/Guard";
import Page from "@/components/ui/Page";
import Eyebrow from "@/components/ui/Eyebrow";
import Heading from "@/components/ui/Heading";
import { EmptyState } from "@/components/ui/States";
import PoolTimerCard from "@/components/pool/PoolTimerCard";
import PoolMembersCard from "@/components/pool/PoolMembersCard";
import { useData } from "@/lib/data";
import { useFbAuth } from "@/lib/fbAuth";
import { useNow, clock } from "@/lib/clock";
import { castVote, leaveDrop } from "@/lib/actions";
import { isPoolOpen, perHead } from "@/lib/rules";
import { focusRing, headingXl, panel } from "@/lib/ui";

export const Route = createFileRoute("/pool")({
  ssr: false,
  validateSearch: (search) => ({ drop: typeof search.drop === "string" ? search.drop : undefined }),
  head: () => ({
    meta: [
      { title: "The pool — Gatebite" },
      { name: "description", content: "See who joined, what they ordered and what the delivery fee is per head." },
    ],
  }),
  component: PoolRoute,
});

const redBtn = `${focusRing} inline-flex w-full items-center justify-center rounded-full bg-flag px-6 py-4 text-[15px] font-bold text-white transition-colors hover:bg-flag/90`;
const outlineBtn = `${focusRing} inline-flex w-full items-center justify-center rounded-full border border-ink px-6 py-3.5 text-[15px] font-bold text-ink transition-colors hover:bg-ink/5`;

function PoolRoute() {
  return (
    <Guard>
      <PoolPage />
    </Guard>
  );
}

function PoolPage() {
  const { drop: dropParam } = Route.useSearch();
  const { user } = useFbAuth();
  const { drops, dropById, membersOf, restaurantOf, myDrops, myMembership, run } = useData();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const now = useNow(1000) || Date.now();

  const mineDrops = myDrops(user.email);
  const drop =
    (dropParam && dropById(dropParam)) ||
    mineDrops.find((entry) => entry.status === "open") ||
    mineDrops[0] ||
    drops.find((entry) => entry.gate === "Main gate" && entry.slot === "9:30 PM") ||
    drops[0];

  if (!drop) {
    return (
      <Page>
        <EmptyState
          title="No pool yet"
          body="Join a drop and your pool opens here."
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

  const members = membersOf(drop.id);
  const active = members.filter((member) => member.active);
  const mine = myMembership(drop.id);
  const candidates = (drop.candidate_ids || []).map(restaurantOf).filter(Boolean);
  const pooled = active.reduce((sum, member) => sum + (Number(member.total) || 0), 0);
  const open = isPoolOpen(drop, now);
  const seconds = Math.max(0, Math.floor((new Date(drop.lock_at).getTime() - now) / 1000));
  const reminder = open && seconds > 0 && seconds <= 900;
  const isCaptain = drop.captain_email === user.email;

  const handleVote = async (restaurantId) => {
    setBusy(true);
    const result = await run(() => castVote(drop.id, user, restaurantId));
    setBusy(false);
    if (result.ok) toast.success("Vote counted");
  };

  const handleLeave = async () => {
    setBusy(true);
    const result = await run(() => leaveDrop(drop.id, user));
    setBusy(false);
    if (result.ok) {
      toast("Left the pool");
      navigate({ to: "/drops" });
    }
  };

  return (
    <Page className="pt-6">
      {reminder ? (
        <div className="mb-6 flex items-center gap-3 rounded-[18px] border border-flag/40 bg-flag/5 px-4 py-3">
          <Clock size={16} className="text-flag" aria-hidden="true" />
          <p className="text-[13px] font-bold text-ink">
            Locks in {Math.ceil(seconds / 60)} min — add your items before the captain locks the order.
          </p>
        </div>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-7">
        <div>
          <Eyebrow>Pool progress</Eyebrow>
          <Heading className={`mt-4 ${headingXl}`}>
            {drop.gate}
            <br />
            {drop.slot}
          </Heading>
          <PoolTimerCard
            label={open ? "Locks in" : drop.status === "collapsed" ? "Collapsed" : "Locked"}
            time={open ? clock(seconds) : "00:00:00"}
            seats={members}
            count={active.length}
            fee={perHead(active.length)}
          />
        </div>

        <PoolMembersCard name={drop.restaurant_name} active={active} pooled={pooled}>
          <div className="mt-5 flex flex-col gap-2.5">
            <Link to="/assistant" search={{ drop: drop.id }} aria-label="Add more items" className={redBtn}>
              Add more items
            </Link>
            <Link to="/assistant" search={{ drop: drop.id }} aria-label="Ask the assistant" className={outlineBtn}>
              Ask assistant
            </Link>
            {isCaptain && open ? (
              <Link to="/captain" search={{ drop: drop.id }} aria-label="Open the captain view" className={outlineBtn}>
                Captain view
              </Link>
            ) : null}
            {mine && open && !isCaptain ? (
              <button
                type="button"
                onClick={handleLeave}
                disabled={busy}
                aria-label="Leave this pool"
                className={`${focusRing} inline-flex items-center justify-center rounded-full px-6 py-2 text-[13px] font-bold text-ink-soft transition-colors hover:text-flag disabled:opacity-40`}
              >
                Leave pool
              </button>
            ) : null}
          </div>
        </PoolMembersCard>
      </div>

      {open && mine && candidates.length === 2 ? (
        <section className={`${panel} mt-6 rounded-[26px] p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[20px] font-bold text-ink">Vote · one restaurant per drop</h2>
            <p className="text-[12px] text-ink-soft">Ties go to the earlier vote</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {candidates.map((candidate) => {
              const votes = active.filter((member) => member.vote_restaurant_id === candidate.id).length;
              const chosen = mine.vote_restaurant_id === candidate.id;
              return (
                <button
                  key={candidate.id}
                  type="button"
                  onClick={() => handleVote(candidate.id)}
                  disabled={busy}
                  aria-pressed={chosen}
                  aria-label={`Vote for ${candidate.name}`}
                  className={`${focusRing} flex items-center justify-between rounded-[18px] border px-4 py-3 text-left transition-colors disabled:opacity-50 ${
                    chosen ? "border-ink bg-ink text-paper" : "border-hairline text-ink hover:border-ink"
                  }`}
                >
                  <span>
                    <span className="block text-[15px] font-bold">{candidate.name}</span>
                    <span className={`block text-[12px] ${chosen ? "text-paper/70" : "text-ink-soft"}`}>
                      {votes} vote{votes === 1 ? "" : "s"}
                    </span>
                  </span>
                  {chosen ? <Check size={16} aria-hidden="true" /> : null}
                </button>
              );
            })}
          </div>
        </section>
      ) : null}
    </Page>
  );
}