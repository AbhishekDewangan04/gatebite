import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Flame, LogOut, Menu } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ThemeToggle from "@/components/site/ThemeToggle";
import { useFbAuth } from "@/lib/fbAuth";
import { useData } from "@/lib/data";
import { DIETS, dietLabel, useDiet } from "@/lib/diet";
import { initials } from "@/lib/rules";
import { focusRing, pillOutline } from "@/lib/ui";

const ORDERS = [
  { to: "/captain", label: "Captain" },
  { to: "/tracking", label: "Tracking" },
  { to: "/receipt", label: "Receipt" },
];

const MOBILE = [
  { to: "/", label: "Home" },
  { to: "/drops", label: "Drops" },
];

const MOBILE_TAIL = [{ to: "/insights", label: "Insights" }];

export default function Nav() {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const { user, signOut } = useFbAuth();
  const [diet, setDiet] = useDiet();
  const navigate = useNavigate();
  const data = useData();
  const streak = data?.streak || 0;

  const isActive = (to) => (to === "/" ? path === "/" : path === to || path.startsWith(`${to}/`));
  const ordersActive = ORDERS.some((link) => isActive(link.to));
  const insightsActive = isActive("/insights");

  const linkCls = (on) =>
    `rounded-sm text-[12px] font-bold uppercase tracking-[0.14em] transition-colors ${focusRing} ${
      on ? "text-action" : "text-ink hover:text-action"
    }`;

  const handleSignOut = async () => {
    await signOut();
    toast("Signed out");
    navigate({ to: "/" });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-hairline/70 bg-paper/92 backdrop-blur">
      <div className="relative mx-auto flex h-[70px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-5 md:h-[78px] md:px-8">
        <Link
          to="/"
          aria-label="Gatebite home"
          className={`font-display text-[24px] leading-none tracking-[0.02em] text-ink ${focusRing} rounded-sm md:text-[27px]`}
        >
          GATEBITE
        </Link>

        <nav
          aria-label="Main"
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-5 md:flex lg:gap-9"
        >
          <Link to="/" aria-label="Home" className={linkCls(path === "/")}>
            Home
          </Link>
          <Link to="/drops" aria-label="Drops" className={linkCls(isActive("/drops"))}>
            Drops
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="Orders" className={`flex items-center gap-1.5 ${linkCls(ordersActive)}`}>
              Orders
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-[190px] rounded-2xl border-hairline bg-panel">
              {ORDERS.map((link) => (
                <DropdownMenuItem key={link.to} asChild className="cursor-pointer text-[13px] text-ink">
                  <Link to={link.to} aria-label={link.label}>
                    {link.label}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Link to="/insights" aria-label="Insights" className={linkCls(insightsActive)}>
            Insights
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <ThemeToggle />

          {user ? (
            <div className="flex items-center gap-2">
              {streak > 0 ? (
                <span
                  aria-label={`${streak} day streak`}
                  className="hidden items-center gap-1 rounded-full border border-hairline px-2 py-1 text-[11px] font-bold leading-none text-ink md:flex"
                >
                  <Flame size={12} className="text-flag" aria-hidden="true" />
                  {streak}
                </span>
              ) : null}
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Account menu"
                  className={`flex h-[38px] w-[38px] items-center justify-center overflow-hidden rounded-full bg-charge text-[12px] font-bold uppercase tracking-[0.04em] text-charge-ink ${focusRing}`}
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials(user.displayName, user.email)
                  )}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[240px] rounded-2xl border-hairline bg-panel">
                  <DropdownMenuLabel className="font-normal">
                    <span className="block text-[13px] font-bold text-ink">{user.displayName}</span>
                    <span className="block truncate text-[11px] text-ink-soft">{user.email}</span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-hairline" />
                  <DropdownMenuLabel className="text-[10px] uppercase tracking-[0.14em] text-ink-soft">
                    Dietary profile · {dietLabel(diet)}
                  </DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={diet} onValueChange={setDiet}>
                    {DIETS.map((entry) => (
                      <DropdownMenuRadioItem key={entry.value || "any"} value={entry.value} className="text-[13px]">
                        {entry.label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                  <DropdownMenuSeparator className="bg-hairline" />
                  <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-[13px] text-ink">
                    <LogOut size={14} aria-hidden="true" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <Link
              to="/drops"
              aria-label="Join a drop"
              className={`${pillOutline} hidden px-5 py-2.5 text-[12px] sm:inline-flex`}
            >
              Join a drop →
            </Link>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Open menu"
              className={`flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-ink md:hidden ${focusRing}`}
            >
              <Menu size={17} aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[220px] rounded-2xl border-hairline bg-panel">
              {MOBILE.map((link) => (
                <DropdownMenuItem key={link.to} asChild className="cursor-pointer text-[13px]">
                  <Link to={link.to} aria-label={link.label} className={isActive(link.to) ? "text-action" : "text-ink"}>
                    {link.label}
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuLabel className="text-[10px] uppercase tracking-[0.14em] text-ink-soft">
                Orders
              </DropdownMenuLabel>
              {ORDERS.map((link) => (
                <DropdownMenuItem key={link.to} asChild className="cursor-pointer text-[13px]">
                  <Link to={link.to} aria-label={link.label} className={isActive(link.to) ? "text-action" : "text-ink"}>
                    {link.label}
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator className="bg-hairline" />
              {MOBILE_TAIL.map((link) => (
                <DropdownMenuItem key={link.to} asChild className="cursor-pointer text-[13px]">
                  <Link to={link.to} aria-label={link.label} className={isActive(link.to) ? "text-action" : "text-ink"}>
                    {link.label}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}