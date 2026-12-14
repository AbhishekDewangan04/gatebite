import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { focusRing } from "@/lib/ui";

const STEPS = [
  {
    n: "01",
    title: "Join a drop",
    body: "Pick a gate and a slot before the lock. Your seat holds your place in the pool.",
  },
  {
    n: "02",
    title: "Pool the order",
    body: "Everyone adds dishes to one cart. The pool votes, the captain locks it and places it.",
  },
  {
    n: "03",
    title: "Split the fee",
    body: "One delivery and platform fee, split across the pool. Cash on delivery at the gate.",
  },
];

export default function IntroDialog({ open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[520px] rounded-[26px] border-hairline bg-panel p-0">
        <DialogHeader className="border-b border-hairline px-6 py-6 text-left">
          <DialogTitle className="font-display text-[34px] uppercase leading-none text-ink">
            How it works
          </DialogTitle>
          <DialogDescription className="text-[14px] leading-relaxed text-ink-soft">
            Three steps from a solo fee to a pooled bill.
          </DialogDescription>
        </DialogHeader>

        <ol className="px-6">
          {STEPS.map((step) => (
            <li key={step.n} className="flex gap-4 border-b border-hairline py-4 last:border-0">
              <span aria-hidden="true" className="font-display text-[26px] leading-none text-flag">
                {step.n}
              </span>
              <div className="min-w-0">
                <p className="text-[17px] font-bold leading-tight text-ink">{step.title}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="px-6 pb-6">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close the intro"
            className={`${focusRing} inline-flex w-full items-center justify-center rounded-full bg-flag px-6 py-3.5 text-[14px] font-bold text-white transition-colors hover:bg-flag/90`}
          >
            Got it
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}