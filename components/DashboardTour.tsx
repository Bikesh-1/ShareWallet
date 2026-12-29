"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, X, Sparkles } from "lucide-react";

const steps = [
  {
    title: "Welcome to ShareWallet",
    description:
      "A quick tour will show you where to manage your savings groups, friends, contributions and account activity.",
    section: null,
    target: null,
  },
  {
    title: "Your Home dashboard",
    description:
      "Start here for your ShareWallet workspace, customer ID, friends, groups and a quick overview of your account.",
    section: "home",
    target: "nav-home",
  },
  {
    title: "Savings Groups",
    description:
      "Create or open a group, invite trusted members and manage shared savings in one place.",
    section: "group",
    target: "nav-group",
  },
  {
    title: "Payouts",
    description:
      "Track emergency-fund payouts you receive and check whether each payout is pending or completed.",
    section: "payout",
    target: "nav-payout",
  },
  {
    title: "Friends",
    description:
      "Connect with people on ShareWallet using their unique Customer ID. You can then invite them to your groups.",
    section: "friend",
    target: "nav-friend",
  },
  {
    title: "Contributions",
    description:
      "Review your contribution payments, amounts and payment statuses.",
    section: "contribution",
    target: "nav-contribution",
  },
  {
    title: "Activity",
    description:
      "See your recent transactions and follow your payment history over time.",
    section: "activity",
    target: "nav-activity",
  },
  {
    title: "Notifications",
    description:
      "Stay informed about money requests, approvals and payment updates.",
    section: "notification",
    target: "nav-notification",
  },
  {
    title: "Your Profile",
    description:
      "View your personal details and Customer ID. Keep your account information up to date.",
    section: "profile",
    target: "nav-profile",
  },
  {
    title: "Settings",
    description:
      "Find account security options, sign out and change your password here.",
    section: "setting",
    target: "nav-setting",
  },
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
    return () =>
      window.removeEventListener("sharewallet:start-tour", handleStartTour);
  }, [start]);

  useEffect(() => {
    if (!active) return;
    const current = steps[step];
    if (current.section) {
      window.dispatchEvent(
        new CustomEvent("sharewallet:tour-navigate", {
          detail: current.section,
        })
      );
    }

    let frame = 0;
    let timer = 0;
    const measure = () => {
      if (!current.target) {
        setRect(null);
        return;
      }
      const element = document.querySelector<HTMLElement>(
        `[data-tour="${current.target}"]`
      );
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

    timer = window.setTimeout(() => {
      frame = window.requestAnimationFrame(measure);
    }, 140);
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
  const viewportHeight =
    typeof window === "undefined" ? 768 : window.innerHeight;
  const isSmallScreen = viewportWidth < 640;
  const cardWidth = Math.min(isSmallScreen ? 360 : 400, viewportWidth - 28);
  const cardHeight = isSmallScreen ? 270 : 280;
  const edge = 16;

  let cardLeft = Math.max(edge, (viewportWidth - cardWidth) / 2);
  let cardTop = Math.max(edge, (viewportHeight - cardHeight) / 2);

  if (rect) {
    // Center horizontally over the highlighted dock item, clamped inside viewport
    cardLeft = Math.max(
      edge,
      Math.min(
        rect.left + rect.width / 2 - cardWidth / 2,
        viewportWidth - cardWidth - edge
      )
    );
    // Position cleanly above the bottom dock when target is near the bottom
    const aboveTarget = rect.top - cardHeight - 18;
    cardTop =
      aboveTarget >= edge
        ? aboveTarget
        : Math.max(edge, Math.min(rect.top, viewportHeight - cardHeight - edge));
  }

  return (
    <div className="fixed inset-0 z-[100]">
      {rect ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-full border-2 border-[#D8CCFF] shadow-[0_0_0_9999px_rgba(18,18,18,0.72),0_0_0_6px_rgba(216,204,255,0.22),0_0_32px_rgba(216,204,255,0.35)] transition-all duration-300 ease-out"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
      )}

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="sharewallet-tour-title"
        className="fixed z-[102] overflow-y-auto rounded-2xl border border-black/10 bg-white p-5 text-[#171717] shadow-[0_24px_80px_rgba(0,0,0,0.3)] transition-all duration-300 ease-out sm:p-6"
        style={{
          top: cardTop,
          left: cardLeft,
          width: cardWidth,
          maxHeight: viewportHeight - edge * 2,
        }}
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#D8CCFF]/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#171717]">
            <Sparkles size={13} />
            ShareWallet guide
          </div>
          <button
            type="button"
            onClick={finish}
            aria-label="Close walkthrough"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-[#171717]/60 transition hover:border-[#171717] hover:text-[#171717]"
          >
            <X size={16} />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mb-5 flex items-center gap-3">
          <div
            className="flex flex-1 gap-1.5"
            aria-label={`Step ${step + 1} of ${steps.length}`}
          >
            {steps.map((item, index) => (
              <span
                key={item.title}
                className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                  index <= step ? "bg-[#171717]" : "bg-[#D8CCFF]/40"
                }`}
              />
            ))}
          </div>
          <span className="shrink-0 font-mono text-[10px] font-semibold tracking-wider text-[#171717]/50">
            {String(step + 1).padStart(2, "0")} /{" "}
            {String(steps.length).padStart(2, "0")}
          </span>
        </div>

        {/* Content */}
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#171717]/45">
          Step {step + 1}
        </p>
        <h2
          id="sharewallet-tour-title"
          className="font-anton text-2xl uppercase leading-tight tracking-wide text-[#171717]"
        >
          {current.title}
        </h2>
        <p className="mt-2.5 text-sm leading-6 text-[#171717]/65">
          {current.description}
        </p>

        {/* Actions */}
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-black/10 pt-4">
          <button
            type="button"
            onClick={finish}
            className="rounded-lg px-2 py-2 text-xs font-medium text-[#171717]/55 transition hover:text-[#171717]"
          >
            Skip tour
          </button>

          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((value) => Math.max(0, value - 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#171717] transition hover:border-[#171717]"
              >
                <ArrowLeft size={14} /> Back
              </button>
            )}

            {step < steps.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setStep((value) => Math.min(steps.length - 1, value + 1))
                }
                className="group/btn relative isolate inline-flex items-center gap-1.5 overflow-hidden rounded-xl bg-[#171717] px-4 py-2.5 text-xs font-semibold text-[#fafafa] transition-all duration-300 hover:text-[#171717]"
              >
                <span className="absolute inset-0 -z-10 translate-y-full bg-[#D8CCFF] transition-transform duration-300 ease-out group-hover/btn:translate-y-0" />
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  Continue <ArrowRight size={14} />
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={finish}
                className="group/btn relative isolate inline-flex items-center gap-1.5 overflow-hidden rounded-xl bg-[#171717] px-4 py-2.5 text-xs font-semibold text-[#fafafa] transition-all duration-300 hover:text-[#171717]"
              >
                <span className="absolute inset-0 -z-10 translate-y-full bg-[#D8CCFF] transition-transform duration-300 ease-out group-hover/btn:translate-y-0" />
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  Finish tour <Check size={14} />
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      <button
        type="button"
        aria-label="Close tour"
        onClick={finish}
        className="fixed inset-0 z-[99] cursor-default"
      />
    </div>
  );
}