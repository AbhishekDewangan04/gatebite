import { clock } from "@/lib/clock";
import { gateLabel } from "@/lib/rules";

export default function TonightCard({ drop, secondsLeft }) {
  const [time, meridiem] = String(drop.slot).replace(":", ".").split(" ");
  return (
    <div className="text-right">
      <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-ink">Tonight&rsquo;s drop</p>
      <p className="mt-3 font-display text-[84px] leading-[1.02] text-action">
        <span className="block">{time}</span>
        <span className="block">{meridiem}</span>
      </p>
      <p className="mt-4 text-[12px] font-bold uppercase leading-[1.55] tracking-[0.04em] text-ink">
        {gateLabel(drop.gate)} · {drop.members || 0} of {drop.slots || 6} joined
        <br />
        Locks in {clock(secondsLeft)}
      </p>
    </div>
  );
}