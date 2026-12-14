import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import Heading from "@/components/ui/Heading";
import Page from "@/components/ui/Page";
import HeroArt from "@/components/home/HeroArt";
import { BowlMark } from "@/components/home/Bowl";
import IntroDialog from "@/components/home/IntroDialog";
import TonightCard from "@/components/home/TonightCard";
import { TONIGHT } from "@/lib/sample";
import { useLoopCountdown } from "@/lib/clock";
import { useData } from "@/lib/data";
import { SOLO_FEE, perHead } from "@/lib/rules";
import { focusRing } from "@/lib/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gatebite — eat together, split the fee" },
      {
        name: "description",
        content:
          "Hostel group food ordering. Join a scheduled drop, pool one order and split the delivery fee across the gate.",
      },
    ],
  }),
  component: HomePage,
});

const primaryBtn = `inline-flex items-center justify-center gap-2 rounded-full bg-flag px-7 py-4 text-[15px] font-bold text-white transition-colors hover:bg-flag/90 ${focusRing}`;
const outlineBtn = `inline-flex items-center justify-center gap-2 rounded-full border border-ink px-7 py-4 text-[15px] font-bold text-ink transition-colors hover:bg-ink/5 disabled:opacity-40 ${focusRing}`;

function HomePage() {
  const data = useData();
  const [introOpen, setIntroOpen] = useState(false);
  const secondsLeft = useLoopCountdown(1450, 1440);

  const live = data?.drops?.find((entry) => entry.gate === "Main gate" && entry.slot === "9:30 PM");
  const joined = live ? data.membersOf(live.id).filter((member) => member.active).length : 0;
  const drop = live
    ? {
        gate: live.gate,
        slot: live.slot,
        members: joined,
        slots: 6,
        perHead: Math.round(perHead(joined)),
      }
    : TONIGHT;

  return (
    <Page className="pb-10 pt-8">
      <section className="relative lg:min-h-[740px]">
        <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-ink">
          Hostel group ordering — free of solo fees
        </p>

        <Heading
          dot={false}
          className="relative z-10 mt-10 whitespace-nowrap lg:mt-[72px]"
          style={{ fontSize: "clamp(64px, 17.5vw, 250px)" }}
        >
          Gatebite
        </Heading>

        <div className="relative z-10">
          <p className="mt-10 font-serif text-[30px] italic leading-none text-action md:text-[38px] lg:mt-12">
            one gate. one order. less to pay.
          </p>
          <p className="mt-6 max-w-[440px] text-[16px] leading-relaxed text-ink">
            Join a scheduled drop, add your dishes, and let the whole hostel split the delivery and platform fee.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 lg:mt-[60px]">
            <Link to="/drops" aria-label="Join a Drop" className={primaryBtn}>
              Join a Drop <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setIntroOpen(true)}
              aria-label="Watch intro"
              className={outlineBtn}
            >
              <Play size={13} fill="currentColor" aria-hidden="true" /> Watch Intro
            </button>
          </div>
        </div>

        <div className="relative mx-auto mt-10 w-full max-w-[460px] lg:pointer-events-none lg:absolute lg:left-[43.3%] lg:top-[60px] lg:mx-0 lg:mt-0 lg:w-[44.7%] lg:max-w-none">
          <HeroArt className="h-auto w-full" />
        </div>

        <div className="mt-8 lg:absolute lg:right-0 lg:top-[80px] lg:mt-0">
          <TonightCard drop={drop} secondsLeft={secondsLeft} />
        </div>

        <Link
          to="/drops"
          aria-label="Join a drop"
          className={`hidden h-[58px] w-[58px] items-center justify-center rounded-full bg-charge text-charge-ink lg:absolute lg:bottom-4 lg:left-[41%] lg:mt-0 lg:flex ${focusRing}`}
        >
          <ArrowUpRight size={20} strokeWidth={2.4} aria-hidden="true" />
        </Link>

        <div className="mt-8 flex items-center gap-4 lg:absolute lg:bottom-0 lg:right-[4.8%] lg:mt-0">
          <div className="flex h-[88px] w-[90px] items-center justify-center rounded-[18px] bg-flag">
            <BowlMark className="w-[62px]" />
          </div>
          <div>
            <p className="font-display text-[48px] leading-none text-action">₹{drop.perHead}</p>
            <p className="mt-1 text-[12px] font-bold uppercase leading-[1.35] tracking-[0.04em] text-ink">
              Per head delivery
              <br />
              Solo it&rsquo;s ₹{SOLO_FEE}
            </p>
          </div>
        </div>
      </section>

      <IntroDialog open={introOpen} onOpenChange={setIntroOpen} />
    </Page>
  );
}