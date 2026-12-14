import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import Eyebrow from "@/components/ui/Eyebrow";
import Heading from "@/components/ui/Heading";
import HeroArt from "@/components/home/HeroArt";
import { showTestLogin, useFbAuth } from "@/lib/fbAuth";
import { focusRing, headingXl } from "@/lib/ui";

export const Route = createFileRoute("/signin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Sign in — Gatebite" },
      { name: "description", content: "Sign in with Google to join your hostel's next Gatebite drop." },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  const { user, loading, signIn, signInTest } = useFbAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/drops" });
  }, [loading, user, navigate]);

  const handleTest = () => {
    signInTest();
    navigate({ to: "/drops" });
  };

  const handleGoogle = async () => {
    setBusy(true);
    const result = await signIn();
    setBusy(false);
    if (result.ok) {
      toast.success("Signed in");
      navigate({ to: "/drops" });
      return;
    }
    if (result.reason === "closed") toast("Sign-in cancelled");
    else if (result.reason === "blocked") toast.error("Popup blocked — allow popups and try again");
    else if (result.reason === "unconfigured") toast.error("Google sign-in is not configured yet");
    else toast.error("Could not sign in, try again");
  };

  return (
    <main className="mx-auto w-full max-w-[1440px] overflow-x-hidden px-4 pb-24 pt-10 sm:px-5 md:px-8 md:pt-16">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-10">
        <div className="order-2 lg:order-1">
          <Eyebrow>Welcome back</Eyebrow>
          <Heading className={`mt-5 ${headingXl}`}>
            Your hostel&rsquo;s
            <br />
            gate is open
          </Heading>
          <p className="mt-6 max-w-[420px] text-[18px] leading-relaxed text-ink-soft">
            Sign in with your college Google account to join tonight&rsquo;s drops.
          </p>
        </div>

        <div className="relative order-1 mx-auto w-full max-w-[540px] pb-28 lg:order-2 lg:ml-auto">
          <HeroArt className="h-auto w-full" />
          <div className="absolute bottom-0 left-0 w-[92%] rounded-[26px] border border-hairline bg-panel p-8 lg:-left-[11%] lg:w-[75%]">
            <h2 className="text-[28px] font-bold leading-none text-ink">Sign in</h2>
            <p className="mt-3 text-[14px] text-ink-soft">One tap. No passwords.</p>
            <button
              type="button"
              onClick={handleGoogle}
              disabled={busy || loading}
              aria-label="Continue with Google"
              className={`mt-6 inline-flex w-full items-center justify-center gap-3 rounded-full bg-flag px-6 py-4 text-[15px] font-bold text-white transition-colors hover:bg-flag/90 disabled:opacity-50 ${focusRing}`}
            >
              {busy ? <Loader2 size={17} className="animate-spin" aria-hidden="true" /> : null}
              {busy ? "Opening Google" : "Continue with Google"}
            </button>
            {showTestLogin ? (
              <button
                type="button"
                onClick={handleTest}
                aria-label="Continue as test user"
                className={`mt-2.5 inline-flex w-full items-center justify-center rounded-full border border-ink px-6 py-3.5 text-[15px] font-bold text-ink transition-colors hover:bg-ink/5 ${focusRing}`}
              >
                Continue as test user
              </button>
            ) : null}
            <p className="mt-5 text-center text-[12px] text-ink-soft">
              By continuing you agree to the hostel drop rules.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}