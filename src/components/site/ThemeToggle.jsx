import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { focusRing } from "@/lib/ui";

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={toggle}
      className={`relative h-8 w-[60px] shrink-0 rounded-full border bg-transparent transition-colors ${dark ? "border-charge" : "border-ink"} ${focusRing}`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full transition-all duration-300 ${
          dark ? "left-[3px] bg-charge text-charge-ink" : "left-[31px] bg-flag text-white"
        }`}
      >
        {dark ? <Moon size={13} strokeWidth={2.4} /> : <Sun size={13} strokeWidth={2.4} />}
      </span>
    </button>
  );
}