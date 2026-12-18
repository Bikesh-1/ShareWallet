"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, ChevronDown, CircleHelp, Menu, ShieldCheck, Sparkles, Users, Wallet, X } from "lucide-react";
import { useState } from "react";

const groups = [
  { name: "Goa with the gang", people: "6 members", saved: "₹18,500", target: "₹25,000", progress: 74, tint: "mint", initials: ["A", "R", "S", "K"] },
  { name: "Emergency circle", people: "4 members", saved: "₹32,000", target: "₹40,000", progress: 80, tint: "lavender", initials: ["M", "P", "N", "A"] },
];

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="ShareWallet home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#101B17] text-[#B9F3D5]">
        <Wallet size={19} strokeWidth={2.2} />
      </span>
      <span className="text-[19px] font-extrabold tracking-[-0.8px] text-[#14221C]">sharewallet<span className="text-[#67B895]">.</span></span>
    </Link>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="min-h-screen overflow-hidden bg-[#F8FAF7] text-[#14221C]">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[760px] bg-[radial-gradient(ellipse_at_75%_35%,rgba(185,243,213,0.26),transparent_42%)]" />
      <header className="relative z-20 mx-auto flex w-full max-w-[1240px] items-center justify-between px-6 py-6 sm:px-10 lg:px-12">
        <Brand />
        <nav className="hidden items-center gap-9 text-[13px] font-semibold text-[#65736B] md:flex">
          <a href="#how-it-works" className="transition-colors hover:text-[#14221C]">How it works</a>
          <a href="#why-sharewallet" className="transition-colors hover:text-[#14221C]">Why ShareWallet</a>
          <a href="#faq" className="transition-colors hover:text-[#14221C]">FAQs</a>
        </nav>
        <div className="hidden items-center gap-5 md:flex">
          <Link href="/login" className="text-[13px] font-bold text-[#26352D] transition-colors hover:text-[#4D9B78]">Log in</Link>
          <Link href="/register" className="inline-flex items-center gap-2 rounded-full bg-[#14221C] px-5 py-3 text-[13px] font-bold text-white transition hover:bg-[#294438]">
            Get started <ArrowUpRight size={15} />
          </Link>
        </div>
        <button onClick={() => setMenuOpen(!menuOpen)} className="grid h-10 w-10 place-items-center rounded-full border border-[#E2EAE3] bg-white md:hidden" aria-label="Toggle menu">
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </header>

      {menuOpen && (
        <div className="relative z-30 mx-6 rounded-2xl border border-[#E4EBE5] bg-white p-5 shadow-xl md:hidden">
          <div className="flex flex-col gap-4 text-sm font-semibold text-[#43534A]">
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
            <a href="#why-sharewallet" onClick={() => setMenuOpen(false)}>Why ShareWallet</a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>FAQs</a>
            <Link href="/login">Log in</Link>
            <Link href="/register" className="rounded-full bg-[#14221C] px-5 py-3 text-center text-white">Get started</Link>
          </div>
        </div>
      )}

      <section className="relative z-10 mx-auto grid min-h-[690px] w-full max-w-[1240px] items-center gap-14 px-6 pb-20 pt-12 sm:px-10 lg:grid-cols-[1.02fr_0.98fr] lg:px-12 lg:pb-28 lg:pt-10">
        <div className="relative z-10 max-w-[590px]">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#DDEBE1] bg-white/80 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[1.4px] text-[#4E8067]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#69C99A]" /> A better way to save together
          </div>
          <h1 className="max-w-[650px] text-[clamp(3.7rem,7vw,6.7rem)] font-extrabold leading-[0.96] tracking-[-0.078em] text-[#14221C]">
            Big plans.<br />
            <span className="relative inline-block text-[#69B990]">Shared effort.</span>
          </h1>
          <p className="mt-7 max-w-[480px] text-[16px] leading-[1.85] text-[#68776E] sm:text-[18px]">
            Save as a team, stay on the same page, and be ready for what matters. Shared goals and emergency funds, made simple.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className="group inline-flex items-center justify-center gap-3 rounded-full bg-[#14221C] px-7 py-[17px] text-[14px] font-bold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#294438]">
              Start a shared wallet <ArrowUpRight size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <a href="#how-it-works" className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DCE6DE] bg-white px-7 py-[17px] text-[14px] font-bold text-[#34463B] transition hover:border-[#B9D9C5] hover:bg-[#F3FAF5]">
              See how it works <ArrowDownRight size={16} />
            </a>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-[12px] font-semibold text-[#7A887F]">
            <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-[#5EAE83]" /> Your group, your control</span>
            <span className="inline-flex items-center gap-2"><Users size={16} className="text-[#5EAE83]" /> Built for doing it together</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[540px] lg:ml-auto">
          <div className="absolute -right-5 top-10 h-64 w-64 rounded-full bg-[#DDF7E8] blur-3xl" />
          <div className="absolute -bottom-7 -left-8 h-52 w-52 rounded-full bg-[#E9E6FB] blur-3xl" />
          <div className="relative rounded-[30px] border border-[#E5ECE6] bg-white p-5 shadow-[0_24px_80px_rgba(29,61,43,0.09)] sm:p-7">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[1.6px] text-[#8A978F]">Your shared space</p>
                <h2 className="mt-1.5 text-[22px] font-extrabold tracking-[-1px] text-[#1A2B22]">The Weekend Fund</h2>
              </div>
              <span className="rounded-full bg-[#EAF8EF] px-3 py-1.5 text-[10px] font-bold text-[#4A9A70]">ACTIVE</span>
            </div>

            <div className="mt-7 rounded-[22px] bg-[#14221C] p-6 text-white sm:p-7">
              <div className="flex items-center justify-between text-[12px] text-white/60">
                <span>Total saved together</span><span className="inline-flex items-center gap-1"><Sparkles size={13} /> On track</span>
              </div>
              <div className="mt-2 flex items-end justify-between">
                <p className="text-[clamp(2.4rem,5vw,3.3rem)] font-extrabold tracking-[-2.8px]">₹24,800</p>
                <p className="pb-2 text-[12px] text-white/55">of ₹30,000</p>
              </div>
              <div className="mt-5 h-[7px] overflow-hidden rounded-full bg-white/15">
                <div className="h-full w-[82.6%] rounded-full bg-[#A8EBC6]" />
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-white/55"><span>82% of your goal</span><span>₹5,200 to go</span></div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <p className="text-[13px] font-extrabold text-[#27382E]">Your people</p>
              <p className="text-[11px] font-semibold text-[#87938B]">4 members</p>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex -space-x-2">
                {["#D5EBDD", "#F5E4D5", "#E5E0F8", "#DCE9F3"].map((c, i) => <span key={i} className="grid h-9 w-9 place-items-center rounded-full border-[3px] border-white text-[10px] font-extrabold text-[#40564A]" style={{ background: c }}>{["A","R","S","K"][i]}</span>)}
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#5A9B76]"><span className="h-1.5 w-1.5 rounded-full bg-[#70C99B]" /> Everyone's in</span>
            </div>

            <div className="mt-6 border-t border-[#EEF1ED] pt-5">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-extrabold text-[#27382E]">Recent contributions</p>
                <span className="text-[10px] font-bold text-[#94A097]">THIS MONTH</span>
              </div>
              <div className="mt-4 space-y-3.5">
                {[["A","Aarav","₹2,000","2 min ago","#D5EBDD"],["R","Riya","₹1,500","Yesterday","#F5E4D5"],["S","Sam","₹2,000","Yesterday","#E5E0F8"]].map(([initial,name,amount,time,tint]) => (
                  <div key={name} className="flex items-center gap-3">
                    <span className="grid h-8 w-8 place-items-center rounded-full text-[10px] font-extrabold text-[#40564A]" style={{background:tint}}>{initial}</span>
                    <div className="min-w-0 flex-1"><p className="text-[11px] font-bold text-[#35463B]">{name}</p><p className="text-[10px] text-[#9AA49D]">{time}</p></div>
                    <p className="text-[12px] font-extrabold text-[#26392E]">+{amount}</p>
                    <Check size={14} className="text-[#69B990]" />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="absolute -bottom-6 -left-7 hidden items-center gap-3 rounded-2xl border border-[#E5ECE6] bg-white px-4 py-3 shadow-[0_14px_35px_rgba(29,61,43,0.08)] sm:flex">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#EAF8EF] text-[#5BA77B]"><ShieldCheck size={18} /></span>
            <span><span className="block text-[11px] font-extrabold text-[#26392E]">Made for peace of mind</span><span className="block text-[10px] text-[#8A978F]">Every contribution, in one place</span></span>
          </div>
        </div>
      </section>

      <section className="relative z-10 border-y border-[#E9EEE9] bg-white/75">
        <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-7 px-6 py-7 sm:grid-cols-4 sm:px-10 lg:px-12">
          {[["01","Create a group"],["02","Set a shared goal"],["03","Contribute together"],["04","Make it happen"]].map(([n,label]) => (
            <div key={n} className="flex items-center gap-3"><span className="text-[11px] font-extrabold text-[#76B996]">{n}</span><span className="text-[12px] font-bold text-[#637168]">{label}</span></div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-[1240px] scroll-mt-10 px-6 py-24 sm:px-10 lg:px-12 lg:py-28">
        <div className="max-w-[620px]">
          <p className="text-[11px] font-extrabold uppercase tracking-[1.8px] text-[#69A985]">Less chasing. More doing.</p>
          <h2 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-[-2px] text-[#17271E] sm:text-5xl">Good things happen<br />when we <span className="text-[#69B990]">save together.</span></h2>
          <p className="mt-5 max-w-[510px] text-[15px] leading-8 text-[#758179]">Whether it is a trip, a big purchase or a little backup for life, make the plan together and keep everyone in the loop.</p>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {[
            {n:"01",title:"Bring your people",desc:"Create a group and invite the people you are saving with. Your shared space starts here.",icon:<Users size={20}/>,bg:"#EAF8EF"},
            {n:"02",title:"Pick what matters",desc:"Set a target and a timeline that works for everyone. Keep the goal visible and clear.",icon:<Wallet size={20}/>,bg:"#F0EEFB"},
            {n:"03",title:"Watch it add up",desc:"Track contributions and group progress in one place. Small steps become a big win.",icon:<ArrowUpRight size={20}/>,bg:"#FBF2E8"},
          ].map((item) => (
            <article key={item.n} className="rounded-[24px] border border-[#E7EDE7] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[#C9E4D2]">
              <div className="flex items-center justify-between"><span className="text-[11px] font-extrabold tracking-[1.5px] text-[#9AA79D]">{item.n}</span><span className="grid h-11 w-11 place-items-center rounded-2xl text-[#4F9670]" style={{background:item.bg}}>{item.icon}</span></div>
              <h3 className="mt-8 text-[20px] font-extrabold tracking-[-.8px] text-[#1D2D23]">{item.title}</h3>
              <p className="mt-3 text-[13px] leading-7 text-[#7D8981]">{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="why-sharewallet" className="scroll-mt-8 bg-[#EAF6EE]">
        <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-6 py-20 sm:px-10 lg:grid-cols-[.9fr_1.1fr] lg:px-12 lg:py-24">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[1.8px] text-[#5C9D78]">A little more together</p>
            <h2 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-[-2px] text-[#17271E] sm:text-5xl">Your goals deserve<br />a <span className="text-[#69B990]">shared space.</span></h2>
            <p className="mt-5 max-w-[430px] text-[14px] leading-8 text-[#6C7C70]">No more scattered messages or wondering who has contributed. Keep the plan, the people and the progress together.</p>
            <Link href="/register" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#14221C] px-6 py-4 text-[13px] font-bold text-white transition hover:bg-[#294438]">Create your first group <ArrowRight size={16}/></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["One place for everyone","Keep group goals and contributions organised."],
              ["Progress you can see","Know how close your group is to its goal."],
              ["Built around your plans","From weekend getaways to rainy-day funds."],
              ["A clearer money habit","Make saving feel easier when it is shared."],
            ].map(([title,desc],i)=><div key={title} className="rounded-[20px] border border-[#DCEADF] bg-white/80 p-6"><span className="mb-5 grid h-9 w-9 place-items-center rounded-xl bg-[#E8F6ED] text-[#5DA77C]"><Check size={17}/></span><h3 className="text-[15px] font-extrabold text-[#23352A]">{title}</h3><p className="mt-2 text-[12px] leading-6 text-[#7C8A80]">{desc}</p></div>)}
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-[850px] scroll-mt-10 px-6 py-24 sm:px-10">
        <div className="text-center"><p className="text-[11px] font-extrabold uppercase tracking-[1.8px] text-[#69A985]">A few good questions</p><h2 className="mt-3 text-4xl font-extrabold tracking-[-1.8px] text-[#17271E]">Curious? We got you.</h2></div>
        <div className="mt-10 divide-y divide-[#E7EDE7] border-y border-[#E7EDE7]">
          {[
            ["What is ShareWallet?","ShareWallet helps people organise group savings goals and shared emergency funds in one place."],
            ["Who can I create a group with?","You can create a group with friends, family or anyone you are planning to save with."],
            ["Can we track who has contributed?","ShareWallet is designed to keep group contributions and progress visible to members."],
          ].map(([q,a])=><details key={q} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-left text-[14px] font-extrabold text-[#2D3D33]">{q}<ChevronDown size={17} className="shrink-0 text-[#789184] transition-transform group-open:rotate-180"/></summary><p className="max-w-[680px] pt-3 text-[13px] leading-7 text-[#78857D]">{a}</p></details>)}
        </div>
      </section>

      <footer className="bg-[#14221C] text-white">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-8 px-6 py-12 sm:px-10 md:flex-row md:items-center md:justify-between lg:px-12">
          <div><Brand/><p className="mt-4 text-[12px] text-white/50">Better plans start when we save together.</p></div>
          <div className="flex flex-wrap gap-6 text-[12px] font-semibold text-white/65"><a href="#how-it-works" className="hover:text-white">How it works</a><a href="#why-sharewallet" className="hover:text-white">Why ShareWallet</a><a href="#faq" className="hover:text-white">FAQs</a><Link href="/login" className="hover:text-white">Log in</Link></div>
          <p className="text-[11px] text-white/35">© {new Date().getFullYear()} ShareWallet</p>
        </div>
      </footer>
    </main>
  );
}
