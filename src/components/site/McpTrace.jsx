import { useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { focusRing } from "@/lib/ui";

const NOTE =
  "Pool layer is simulated. A captain account places one real cart through Swiggy MCP. Single restaurant, ₹1000 cart cap. Fee figures are placeholders.";

const CALLS = [
  { key: "addresses", name: "get_addresses", purpose: "Reads the captain's saved hostel gate address." },
  { key: "search", name: "search_restaurants", purpose: "Finds the restaurants that deliver to this gate." },
  { key: "menu", name: "get_restaurant_menu", purpose: "Reads the winning restaurant's live menu." },
  { key: "cart", name: "update_food_cart", purpose: "Writes every pooled item into one cart." },
  { key: "place", name: "place_food_order", purpose: "Places the single cash-on-delivery order." },
  { key: "track", name: "track_food_order", purpose: "Polls the delivery until it reaches the gate." },
];

const clockOf = (value) =>
  value
    ? new Date(value).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Calcutta",
      })
    : "Pending";

export default function McpTrace({ marks = {} }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open the Swiggy MCP trace"
          className={`${focusRing} rounded-full px-3 py-2 text-[12px] font-bold text-ink-soft transition-colors hover:text-ink`}
        >
          MCP trace
        </button>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Read the demo data note"
          className={`${focusRing} rounded-full border border-hairline px-3 py-1.5 text-[11px] font-bold text-ink-soft transition-colors hover:border-ink hover:text-ink`}
        >
          Demo data
        </button>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="w-full max-w-full border-l border-hairline bg-panel p-0 sm:max-w-[440px]"
        >
          <div className="flex h-full flex-col">
            <SheetHeader className="border-b border-hairline px-5 py-5 text-left sm:px-6">
              <SheetTitle className="font-display text-[26px] uppercase leading-none text-ink">
                Swiggy MCP trace
              </SheetTitle>
              <SheetDescription className="text-[13px] leading-relaxed text-ink-soft">
                Every call the captain account makes, in the order they fire.
              </SheetDescription>
            </SheetHeader>

            <ol className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {CALLS.map((call, index) => {
                const done = Boolean(marks[call.key]);
                const last = index === CALLS.length - 1;
                return (
                  <li key={call.key} className="relative flex gap-3 pb-5 last:pb-0">
                    <span className="relative flex w-3 shrink-0 justify-center">
                      {last ? null : (
                        <span
                          aria-hidden="true"
                          className={`absolute left-1/2 top-4 h-full w-[2px] -translate-x-1/2 ${
                            done ? "bg-charge" : "bg-hairline"
                          }`}
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className={`relative mt-1.5 h-3 w-3 rounded-full border-2 ${
                          done ? "border-charge bg-charge" : "border-hairline bg-transparent"
                        }`}
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <p className="font-mono text-[13px] font-bold text-ink">{call.name}</p>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] ${
                            done ? "border-charge text-ink" : "border-hairline text-ink-soft"
                          }`}
                        >
                          Simulated
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{call.purpose}</p>
                      <p className="mt-1 font-mono text-[11px] text-ink-soft">{clockOf(marks[call.key])}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <p className="border-t border-hairline px-5 py-4 text-[12px] leading-relaxed text-ink-soft sm:px-6">
              {NOTE}
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}