"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import Navbar from "../components/navbar";

export default function Home() {
  const router = useRouter();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from(".sw-kicker", { y: 18, opacity: 0, duration: 0.65 })
        .from(".sw-word", { yPercent: 110, rotate: 3, opacity: 0, stagger: 0.11, duration: 0.9 }, "-=0.28")
        .from(".sw-copy, .sw-cta", { y: 18, opacity: 0, stagger: 0.12, duration: 0.65 }, "-=0.42")
        .from(".sw-visual", { y: 28, opacity: 0, scale: 0.97, duration: 0.9 }, "-=0.5");
      gsap.to(".sw-orbit", { rotate: 360, duration: 34, repeat: -1, ease: "none" });
      gsap.to(".sw-float-a", { y: -12, duration: 3.2, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".sw-float-b", { y: 10, duration: 4.1, repeat: -1, yoyo: true, ease: "sine.inOut" });
    }, element);
    return () => ctx.revert();
  }, []);

  return (
    <main ref={root} className="min-h-screen overflow-hidden bg-white text-neutral-950">
      <section id="home" className="relative min-h-screen">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -right-40 top-24 h-[34rem] w-[34rem] rounded-full border border-neutral-200/70" />
          <div className="absolute -right-20 top-44 h-[26rem] w-[26rem] rounded-full border border-neutral-200/70" />
          <div className="absolute bottom-0 left-0 h-px w-full bg-neutral-100" />
        </div>
        <Navbar />
        <div className="relative mx-auto grid min-h-screen max-w-[1380px] items-center gap-12 px-6 pb-16 pt-32 sm:px-10 lg:grid-cols-[1.05fr_.95fr] lg:px-16 lg:pt-28">
          <div className="relative z-10 max-w-2xl">
            <div className="sw-kicker mb-8 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-500 sm:text-xs">
              <span className="h-px w-9 bg-neutral-900" /> A better way to save together
            </div>
            <h1 className="overflow-hidden text-[clamp(3.4rem,8.2vw,7.5rem)] font-semibold leading-[.91] tracking-[-.075em]">
              <span className="sw-word block">Money moves</span>
              <span className="sw-word block">better</span>
              <span className="sw-word block text-neutral-400">together<span className="text-neutral-950">.</span></span>
            </h1>
            <p className="sw-copy mt-8 max-w-lg text-base leading-8 text-neutral-500 sm:text-lg">
              Build trusted savings groups, automate contributions, and reach meaningful goals with the people who matter.
            </p>
            <div className="sw-cta mt-9 flex flex-wrap items-center gap-3">
              <button onClick={() => router.push("/signup")} className="group inline-flex items-center gap-4 rounded-full bg-black px-7 py-4 text-sm font-semibold text-white transition-transform duration-300 hover:-translate-y-1">
                Get started <span className="transition-transform group-hover:translate-x-1">↗</span>
              </button>
              <a href="#how-it-works" className="rounded-full border border-neutral-200 px-7 py-4 text-sm font-semibold text-neutral-800 transition-colors hover:border-black">
                See how it works <span aria-hidden="true">↓</span>
              </a>
            </div>
            <div className="sw-copy mt-12 flex items-center gap-5 text-xs text-neutral-400">
              <span className="h-px w-10 bg-neutral-300" /> Built for shared goals, not shared spreadsheets.
            </div>
          </div>

          <div className="sw-visual relative mx-auto flex aspect-square w-full max-w-[590px] items-center justify-center">
            <div className="sw-orbit absolute inset-[7%] rounded-full border border-dashed border-neutral-300" />
            <div className="absolute inset-[18%] rounded-full border border-neutral-200" />
            <div className="absolute inset-[29%] rounded-full bg-neutral-50" />
            <div className="relative z-10 flex h-48 w-48 flex-col items-center justify-center rounded-full bg-black text-white shadow-[0_30px_90px_rgba(0,0,0,.16)] sm:h-60 sm:w-60">
              <span className="text-[10px] uppercase tracking-[.28em] text-white/55">Shared balance</span>
              <span className="mt-3 text-4xl font-semibold tracking-[-.06em] sm:text-5xl">₹24,800</span>
              <span className="mt-3 text-xs text-white/60">Growing together</span>
            </div>
            <div className="sw-float-a absolute left-[3%] top-[21%] z-20 rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_18px_50px_rgba(0,0,0,.08)] sm:left-0">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold">A</span>
                <div><p className="text-xs font-semibold">Aarav</p><p className="text-[10px] text-neutral-400">Contribution received</p></div>
              </div>
              <p className="mt-3 text-lg font-semibold tracking-tight">+ ₹2,000</p>
            </div>
            <div className="sw-float-b absolute bottom-[17%] right-[1%] z-20 rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_18px_50px_rgba(0,0,0,.08)] sm:right-0">
              <p className="text-[10px] uppercase tracking-[.18em] text-neutral-400">Monthly goal</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">68%</p>
              <div className="mt-3 h-1.5 w-32 overflow-hidden rounded-full bg-neutral-100"><div className="h-full w-[68%] rounded-full bg-black" /></div>
            </div>
            <div className="sw-float-a absolute right-[10%] top-[10%] flex h-12 w-12 items-center justify-center rounded-full border border-neutral-200 bg-white text-lg">↗</div>
            <div className="sw-float-b absolute bottom-[11%] left-[12%] flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100 text-sm">✳</div>
          </div>
        </div>
        <div className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-3 text-[10px] uppercase tracking-[.24em] text-neutral-400 md:flex">
          <span className="h-8 w-px bg-neutral-300" /> Scroll to explore
        </div>
      </section>

      <section id="how-it-works" className="border-t border-neutral-100 bg-[#fafafa] px-6 py-24 sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-[1200px] gap-12 md:grid-cols-[.8fr_1.2fr]">
          <div><p className="text-xs font-semibold uppercase tracking-[.22em] text-neutral-400">The simple idea</p><h2 className="mt-5 max-w-sm text-4xl font-semibold leading-tight tracking-[-.06em] sm:text-5xl">Small steps.<br/>Shared progress.</h2></div>
          <div className="grid gap-8 sm:grid-cols-3">
            {[["01","Create a group","Bring your people and your shared goal into one place."],["02","Contribute together","Keep every contribution clear, organised and easy to follow."],["03","Reach the goal","Build consistency and make progress as a team."]].map(([number,title,copy]) => (
              <article key={number} className="border-t border-neutral-300 pt-5">
                <span className="text-xs text-neutral-400">{number}</span><h3 className="mt-8 text-xl font-semibold tracking-tight">{title}</h3><p className="mt-3 text-sm leading-6 text-neutral-500">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <footer id="contact" className="flex flex-col gap-4 bg-white px-6 py-8 text-xs text-neutral-400 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-16">
        <span>© {new Date().getFullYear()} ShareWallet</span><span>Better goals are built together.</span>
      </footer>
    </main>
  );
}
