export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[11px] font-bold uppercase tracking-[0.14em] transition-colors disabled:cursor-not-allowed disabled:opacity-40 " +
  focusRing;

export const pillSolid = `${base} bg-flag text-white hover:bg-flag/90`;
export const pillOutline = `${base} border border-ink text-ink hover:bg-ink hover:text-paper`;
export const pillLime = `${base} bg-charge text-charge-ink hover:bg-charge/85`;
export const pillGhost = `${base} border border-hairline px-4 py-2 text-[10px] text-ink-soft hover:border-ink hover:text-ink`;

export const panel = "rounded-[22px] border border-hairline bg-panel";
export const panelLoose = "rounded-[26px] border border-hairline bg-panel";

export const chipBase =
  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-bold transition-colors " +
  focusRing;
export const chipOn = `${chipBase} border-charge bg-charge text-charge-ink`;
export const chipOff = `${chipBase} border-ink bg-transparent text-ink hover:bg-ink/5`;

export const headingXl = "text-[clamp(40px,12vw,100px)]";

export const label = "text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft";
export const inputCls =
  "w-full rounded-full border border-hairline bg-panel px-4 py-2.5 text-[14px] text-ink placeholder:text-ink-soft/70 focus:outline-none focus-visible:border-ink " +
  focusRing;