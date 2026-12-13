"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, CircleDollarSign, HandCoins, ShieldCheck, Users, Wallet } from "lucide-react";
import gsap from "gsap";
import Navbar from "../components/navbar";

const steps = [
  { number: "01", title: "Create your circle", copy: "Start a group around a goal that matters to everyone." },
  { number: "02", title: "Contribute with clarity", copy: "Keep contributions and shared progress visible to the group." },
  { number: "03", title: "Move forward together", copy: "Build a steady habit and work towards the goal as a team." },
];

const features = [
  { icon: Users, title: "Built around your people", copy: "Bring friends, family or teammates together around one shared plan." },
  { icon: HandCoins, title: "A clearer contribution rhythm", copy: "Make group contributions easier to follow, without scattered messages and spreadsheets." },
  { icon: ShieldCheck, title: "Visibility builds trust", copy: "Keep the group aligned with a shared view of its progress and activity." },
];

export default function Home() {
  const router = useRouter();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from(".sw-kicker", { y: 16, opacity: 0, duration: 0.6 })
        .from(".sw-word", { yPercent: 105, rotate: 2, opacity: 0, stagger: 0.1, duration: 0.85 }, "-=0.25")
        .from(".sw-copy, .sw-actions", { y: 18, opacity: 0, stagger: 0.1, duration: 0.6 }, "-=0.35")
        .from(".sw-product", { y: 26, opacity: 0, scale: 0.98, duration: 0.85 }, "-=0.45");
      gsap.utils.toArray<HTMLElement>(".sw-reveal").forEach((item) => {
        gsap.from(item, {
          y: 32,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: undefined,
          scrollTrigger: { trigger: item, start: "top 88%", once: true },
        });
      });
      gsap.to(".sw-orbit", { rotate: 360, duration: 42, repeat: -1, ease: "none" });
      gsap.to(".sw-float-a", { y: -10, duration: 3.1, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".sw-float-b", { y: 9, duration: 4, repeat: -1, yoyo: true, ease: "sine.inOut" });
    }, element);
    return () => ctx.revert();
  }, []);

  return (
    <main ref={root} className="min-h-screen overflow-hidden bg-white text-neutral-950">
      <section id="home" className="relative isolate min-h-[760px] overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-48 top-20 h-[42rem] w-[42rem] rounded-full border border-neutral-100" />
          <div className="absolute -right-20 top-44 h-[32rem] w-[32rem] rounded-full border border-neutral-100" />
          <div className="absolute bottom-0 left-0 h-px w-full bg-neutral-100" />
        </div>
        <Navbar />
        <div className="relative mx-auto grid min-h-[760px] max-w-[1380px] items-center gap-10 px-6 pb-20 pt-32 sm:px-10 lg:grid-cols-[1.02fr_.98fr] lg:px-16 lg:pt-28">
          <div className="relative z-10 max-w-2xl">
            <div className="sw-kicker mb-7 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.22em] text-neutral-500 sm:text-xs">
              <span className="h-px w-9 bg-black" /> Shared goals. Less friction.
            </div>
            <h1 className="text-[clamp(3.25rem,7.5vw,7.25rem)] font-semibold leading-[.93] tracking-[-.075em]">
              <span className="sw-word block overflow-hidden">Make room</span>
              <span className="sw-word block overflow-hidden">for <span className="text-neutral-400">better</span></span>
              <span className="sw-word block overflow-hidden">tomorrows<span className="text-neutral-400">.</span></span>
            </h1>
            <p className="sw-copy mt-8 max-w-[520px] text-base leading-8 text-neutral-500 sm:text-lg">
              ShareWallet helps your group organise savings, follow contributions and make progress towards the things you want to do together.
            </p>
            <div className="sw-actions mt-9 flex flex-wrap items-center gap-3">
              <button onClick={() => router.push("/signup")} className="group inline-flex items-center gap-4 rounded-full bg-black px-7 py-4 text-sm font-semibold text-white transition-transform hover:-translate-y-1">
                Start a group <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </button>
              <a href="#how-it-works" className="inline-flex items-center gap-2 rounded-full border border-neutral-200 px-7 py-4 text-sm font-semibold text-neutral-800 transition-colors hover:border-black">
                Explore the flow <ArrowDown size={15} />
              </a>
            </div>
            <div className="sw-copy mt-11 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-400">
              <span className="inline-flex items-center gap-2"><Check size={14} className="text-neutral-700" /> Made for shared plans</span>
              <span className="h-1 w-1 rounded-full bg-neutral-300" />
              <span>One place to stay in sync</span>
            </div>
          </div>

          <div className="sw-product relative mx-auto flex aspect-square w-full max-w-[590px] items-center justify-center">
            <div className="sw-orbit absolute inset-[7%] rounded-full border border-dashed border-neutral-300" />
            <div className="absolute inset-[18%] rounded-full border border-neutral-200" />
            <div className="absolute inset-[29%] rounded-full bg-neutral-50" />
            <div className="relative z-10 flex h-48 w-48 flex-col items-center justify-center rounded-full bg-black text-white sm:h-60 sm:w-60">
              <Wallet size={24} strokeWidth={1.5} className="mb-3 text-white/70" />
              <span className="text-[10px] uppercase tracking-[.28em] text-white/55">Group progress</span>
              <span className="mt-3 text-4xl font-semibold tracking-[-.06em] sm:text-5xl">Together</span>
              <span className="mt-3 text-xs text-white/60">One goal at a time</span>
            </div>
            <div className="sw-float-a absolute left-[2%] top-[20%] z-20 w-[205px] rounded-2xl border border-neutral-200 bg-white p-4 sm:left-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-400">Contribution</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100"><ArrowDown size={15} /></span>
              </div>
              <p className="mt-3 text-2xl font-semibold tracking-tight">₹2,000</p>
              <p className="mt-1 text-xs text-neutral-400">Added to the group</p>
            </div>
            <div className="sw-float-b absolute bottom-[16%] right-[1%] z-20 w-[210px] rounded-2xl border border-neutral-200 bg-white p-4 sm:right-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[.16em] text-neutral-400">Shared goal</span>
                <CircleDollarSign size={17} />
              </div>
              <p className="mt-3 text-2xl font-semibold tracking-tight">68%</p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100"><div className="h-full w-[68%] rounded-full bg-black" /></div>
              <p className="mt-2 text-[11px] text-neutral-400">Progress at a glance</p>
            </div>
            <div className="sw-float-a absolute right-[9%] top-[9%] flex h-12 w-12 items-center justify-center rounded-full border border-neutral-200 bg-white text-lg">↗</div>
            <div className="sw-float-b absolute bottom-[9%] left-[10%] flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100 text-sm"><Users size={17} /></div>
          </div>
        </div>
        <div className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-3 text-[10px] uppercase tracking-[.24em] text-neutral-400 md:flex">
          <span className="h-8 w-px bg-neutral-300" /> Scroll to explore
        </div>
      </section>

      <section className="border-y border-neutral-100 bg-white px-6 py-8 sm:px-10 lg:px-16">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-5">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-neutral-400">A shared space for</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm font-medium text-neutral-600">
            <span className="inline-flex items-center gap-2"><Users size={16} /> Friends</span>
            <span className="inline-flex items-center gap-2"><Wallet size={16} /> Families</span>
            <span className="inline-flex items-center gap-2"><HandCoins size={16} /> Teams</span>
            <span className="inline-flex items-center gap-2"><CircleDollarSign size={16} /> Shared plans</span>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="bg-[#FAFAFA] px-6 py-24 sm:px-10 lg:px-16 lg:py-32">
        <div className="mx-auto max-w-[1200px]">
          <div className="sw-reveal grid gap-8 md:grid-cols-[.8fr_1.2fr] md:items-end">
            <div><p className="text-xs font-semibold uppercase tracking-[.22em] text-neutral-400">How it works</p><h2 className="mt-5 max-w-[430px] text-4xl font-semibold leading-[1.05] tracking-[-.065em] sm:text-6xl">A little structure goes a long way.</h2></div>
            <p className="max-w-lg text-base leading-8 text-neutral-500 md:justify-self-end">From the first shared idea to the final milestone, keep everyone moving in the same direction.</p>
          </div>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <article key={step.number} className="sw-reveal border-t border-neutral-300 pt-5">
                <span className="text-xs text-neutral-400">{step.number}</span>
                <h3 className="mt-10 text-2xl font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-4 max-w-xs text-sm leading-7 text-neutral-500">{step.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="bg-white px-6 py-24 sm:px-10 lg:px-16 lg:py-32">
        <div className="mx-auto max-w-[1200px]">
          <div className="sw-reveal max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[.22em] text-neutral-400">Made for momentum</p>
            <h2 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-.065em] sm:text-6xl">Less chasing. More moving forward.</h2>
          </div>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title, copy }, index) => (
              <article key={title} className="sw-reveal min-h-[260px] border border-neutral-200 p-7 transition-colors duration-300 hover:border-neutral-500 sm:p-8">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100"><Icon size={19} strokeWidth={1.6} /></div>
                <span className="mt-9 block text-[10px] font-semibold uppercase tracking-[.18em] text-neutral-400">0{index + 1}</span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-neutral-500">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pb-24 sm:px-10 lg:px-16 lg:pb-32">
        <div className="sw-reveal relative mx-auto max-w-[1200px] overflow-hidden bg-black px-7 py-16 text-white sm:px-12 sm:py-20 lg:px-20">
          <div aria-hidden="true" className="absolute -right-24 -top-40 h-[420px] w-[420px] rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -right-8 -top-24 h-[300px] w-[300px] rounded-full border border-white/10" />
          <div className="relative max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[.22em] text-white/50">Your next goal starts here</p>
            <h2 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-.065em] sm:text-6xl">Good things happen when we plan together.</h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-white/60 sm:text-base">Bring your people together and give your shared plans a place to grow.</p>
            <button onClick={() => router.push("/signup")} className="group mt-9 inline-flex items-center gap-4 rounded-full bg-white px-7 py-4 text-sm font-semibold text-black transition-transform hover:-translate-y-1">
              Create your account <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </section>

      <footer id="contact" className="border-t border-neutral-100 bg-white px-6 py-9 sm:px-10 lg:px-16">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-sm font-semibold tracking-tight">ShareWallet</p><p className="mt-1 text-xs text-neutral-400">Make room for better tomorrows.</p></div>
          <div className="flex items-center gap-6 text-xs text-neutral-500"><a href="#home" className="hover:text-black">Back to top</a><button onClick={() => router.push("/signin")} className="hover:text-black">Sign in</button><button onClick={() => router.push("/signup")} className="hover:text-black">Get started</button></div>
          <span className="text-xs text-neutral-400">© {new Date().getFullYear()} ShareWallet</span>
        </div>
      </footer>
    </main>
  );
}
