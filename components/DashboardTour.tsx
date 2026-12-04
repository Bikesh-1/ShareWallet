"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, X, Sparkles } from "lucide-react";

const steps = [
  { title: "Welcome to ShareWallet", description: "A quick tour will show you where to manage your savings groups, friends, contributions and account activity.", section: null, target: null },
  { title: "Your Home dashboard", description: "Start here for your ShareWallet workspace, customer ID, friends, groups and a quick overview of your account.", section: "home", target: "nav-home" },
  { title: "Savings Groups", description: "Create or open a group, invite trusted members and manage shared savings in one place.", section: "group", target: "nav-group" },
  { title: "Payouts", description: "Track emergency-fund payouts you receive and check whether each payout is pending or completed.", section: "payout", target: "nav-payout" },
  { title: "Friends", description: "Connect with people on ShareWallet using their unique Customer ID. You can then invite them to your groups.", section: "friend", target: "nav-friend" },
  { title: "Contributions", description: "Review your contribution payments, amounts and payment statuses.", section: "contribution", target: "nav-contribution" },
  { title: "Activity", description: "See your recent transactions and follow your payment history over time.", section: "activity", target: "nav-activity" },
  { title: "Notifications", description: "Stay informed about money requests, approvals and payment updates.", section: "notification", target: "nav-notification" },
  { title: "Your Profile", description: "View your personal details and Customer ID. Keep your account information up to date.", section: "profile", target: "nav-profile" },
  { title: "Settings", description: "Find account security options, sign out and change your password here.", section: "setting", target: "nav-setting" },
];

type Rect = { top: number; left: number; width: number; height: number };

export default function DashboardTour() {
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);

  const finish = useCallback(() => {
    setActive(false);
    setRect(null);
  }, []);

  const start = useCallback(() => {
    setStep(0);
    setActive(true);
  }, []);

  useEffect(() => {
    const handleStartTour = () => start();
    window.addEventListener("sharewallet:start-tour", handleStartTour);
    return () => window.removeEventListener("sharewallet:start-tour", handleStartTour);
  }, [start]);

  useEffect(() => {
    if (!active) return;
    const current = steps[step];
    if (current.section) {
      window.dispatchEvent(new CustomEvent("sharewallet:tour-navigate", { detail: current.section }));
    }

    let frame = 0;
    let timer = 0;
    const measure = () => {
      if (!current.target) {
        setRect(null);
        return;
      }
      const element = document.querySelector<HTMLElement>(`[data-tour="${current.target}"]`);
      if (!element) {
        setRect(null);
        return;
      }
      const bounds = element.getBoundingClientRect();
      setRect({
        top: Math.max(8, bounds.top - 6),
        left: Math.max(8, bounds.left - 6),
        width: Math.min(window.innerWidth - 16, bounds.width + 12),
        height: Math.min(window.innerHeight - 16, bounds.height + 12),
      });
    };
    timer = window.setTimeout(() => { frame = window.requestAnimationFrame(measure); }, 140);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [active, step]);

  if (!active) return null;

  const current = steps[step];
  const viewportWidth = typeof window === "undefined" ? 1024 : window.innerWidth;
  const viewportHeight = typeof window === "undefined" ? 768 : window.innerHeight;
  const isSmallScreen = viewportWidth < 640;
  const cardWidth = Math.min(isSmallScreen ? 360 : 400, viewportWidth - 28);
  const cardHeight = isSmallScreen ? 280 : 270;
  const edge = 14;

  let cardLeft = Math.max(edge, (viewportWidth - cardWidth) / 2);
  let cardTop = Math.max(edge, (viewportHeight - cardHeight) / 2);

  if (rect && !isSmallScreen) {
    const rightOfTarget = rect.left + rect.width + 18;
    const fitsRight = viewportWidth - rightOfTarget - edge >= cardWidth;
    cardLeft = fitsRight
      ? rightOfTarget
      : Math.max(edge, Math.min(rect.left, viewportWidth - cardWidth - edge));
    cardTop = Math.max(edge, Math.min(rect.top, viewportHeight - cardHeight - edge));
  } else if (rect) {
    cardTop = Math.max(edge, viewportHeight - cardHeight - edge);
    cardLeft = edge;
  }

  return (
    <div className="fixed inset-0 z-[100]">
      {rect ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-2xl border-2 border-[#15803D] shadow-[0_0_0_9999px_rgba(0,0,0,0.78),0_0_0_5px_rgba(255,107,53,0.10),0_0_30px_rgba(255,107,53,0.18)] transition-all duration-300"
          style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
        />
      ) : (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
      )}

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="sharewallet-tour-title"
        className="fixed z-[102] overflow-y-auto rounded-[26px] border border-[#E5E7EB] bg-[#FFFFFF] p-5 text-[#171717] shadow-[0_24px_90px_rgba(0,0,0,0.55)] sm:p-6"
        style={{
          top: cardTop,
          left: cardLeft,
          width: cardWidth,
          maxHeight: viewportHeight - edge * 2,
        }}
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 sm:text-[11px]">
            <Sparkles size={14} className="text-[#171717]" />
            ShareWallet guide
          </div>
          <button type="button" onClick={finish} aria-label="Close walkthrough" className="rounded-full border border-[#E5E7EB] p-2 text-zinc-500 transition hover:border-white/30 hover:bg-white/10 hover:text-[#171717]">
            <X size={16} />
          </button>
        </div>

        <div className="mb-5 flex items-center gap-3">
          <div className="flex flex-1 gap-1.5" aria-label={`Step ${step + 1} of ${steps.length}`}>
            {steps.map((item, index) => (
              <span key={item.title} className={`h-[3px] flex-1 rounded-full transition-colors duration-300 ${index <= step ? "bg-white" : "bg-white/15"}`} />
            ))}
          </div>
          <span className="shrink-0 font-mono text-[10px] tracking-wider text-zinc-500">{String(step + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}</span>
        </div>

        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">Step {step + 1}</p>
        <h2 id="sharewallet-tour-title" className="text-[22px] font-semibold leading-tight tracking-[-0.04em] sm:text-2xl">{current.title}</h2>
        <p className="mt-3 max-w-[34rem] text-[13px] leading-6 text-zinc-500 sm:text-sm">{current.description}</p>

        <div className="mt-7 flex items-center justify-between gap-3 border-t border-[#E5E7EB] pt-4">
          <button type="button" onClick={finish} className="rounded-xl px-2 py-2 text-xs font-medium text-zinc-500 transition hover:text-[#171717] sm:text-sm">Skip tour</button>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button type="button" onClick={() => setStep((value) => Math.max(0, value - 1))} className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-xs font-semibold text-[#171717] transition hover:border-white/40 hover:bg-white/5 sm:text-sm">
                <ArrowLeft size={14} /> Back
              </button>
            )}
            {step < steps.length - 1 ? (
              <button type="button" onClick={() => setStep((value) => Math.min(steps.length - 1, value + 1))} className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-xs font-bold text-[#171717] transition hover:bg-[#166534] sm:text-sm">
                Continue <ArrowRight size={14} />
              </button>
            ) : (
              <button type="button" onClick={finish} className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-xs font-bold text-[#171717] transition hover:bg-[#166534] sm:text-sm">
                Finish tour <Check size={14} />
              </button>
            )}
          </div>
        </div>
      </section>
      <button type="button" aria-label="Close tour" onClick={finish} className="fixed inset-0 z-[99] cursor-default" />
    </div>
  );
}
