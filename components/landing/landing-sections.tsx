"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CinematicFooter } from "@/components/ui/motion-footer";
import {
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  Check,
  CircleDollarSign,
  HandHeart,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";

const features = [
  {
    number: "01",
    title: "Save as a team",
    description:
      "Bring your people together around a goal and build a saving habit that feels easier when shared.",
    icon: Users,
    tone: "lavender",
  },
  {
    number: "02",
    title: "Stay in sync",
    description:
      "Keep contributions, group activity and upcoming dues clear for everyone in the circle.",
    icon: CalendarDays,
    tone: "peach",
  },
  {
    number: "03",
    title: "Show up for each other",
    description:
      "When an unexpected expense appears, your group can come together and offer support.",
    icon: HandHeart,
    tone: "mint",
  },
];

const steps = [
  {
    number: "01",
    title: "Bring your circle",
    description: "Create a group and invite the friends or people you trust.",
  },
  {
    number: "02",
    title: "Pick a shared goal",
    description: "Agree on the target and contribution plan that works for everyone.",
  },
  {
    number: "03",
    title: "Make it happen",
    description: "Follow progress, stay connected and celebrate the goal together.",
  },
];

function Eyebrow({
  index,
  children,
  light = false,
}: {
  index: string;
  children: React.ReactNode;
  light?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] ${
        light ? "text-white/65" : "text-zinc-500"
      }`}
    >
      <span className={light ? "text-[#C2B9FF]" : "text-[#5948E8]"}>{index}</span>
      <span className={`h-px w-8 ${light ? "bg-white/30" : "bg-zinc-300"}`} />
      {children}
    </div>
  );
}

function AboutSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#F4F2ED] px-5 py-24 sm:px-8 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl">
        <Eyebrow index="01">A little about us</Eyebrow>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-20">
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="max-w-4xl text-[clamp(3.2rem,7.7vw,7.8rem)] font-semibold leading-[0.91] tracking-[-0.085em] text-[#17171B]"
          >
            Big goals feel
            <br />
            <span className="font-serif font-medium italic text-[#5948E8]">
              lighter
            </span>{" "}
            together.
          </motion.h2>

          <div className="max-w-md pb-2 lg:justify-self-end">
            <p className="text-base leading-8 text-zinc-600 sm:text-lg">
              Saving shouldn’t feel like something you have to figure out
              alone. ShareWallet gives your circle one simple place to plan,
              contribute and support one another.
            </p>
            <Link
              href="/signup"
              className="mt-7 inline-flex items-center gap-2 border-b border-[#5948E8] pb-1 text-sm font-bold text-[#5948E8] transition hover:gap-4"
            >
              Find your circle <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="mt-16 grid gap-3 sm:grid-cols-3 lg:mt-24">
          {[
            { value: "Together", label: "Shared goals, shared motivation" },
            { value: "Clearly", label: "Contributions everyone can follow" },
            { value: "Securely", label: "A trusted space for your circle" },
          ].map((item, index) => (
            <motion.div
              key={item.value}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="rounded-2xl border border-black/[0.07] bg-white/65 p-6 sm:p-7"
            >
              <p className="text-2xl font-semibold tracking-[-0.05em] text-[#17171B] sm:text-3xl">
                {item.value}
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-500">{item.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-16 h-72 w-72 rounded-full border border-[#5948E8]/15 sm:h-[420px] sm:w-[420px]"
      />
    </section>
  );
}

function FeatureSection() {
  return (
    <section className="bg-white px-5 py-24 sm:px-8 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow index="02">Made for your people</Eyebrow>
            <h2 className="mt-7 max-w-3xl text-4xl font-semibold leading-[0.98] tracking-[-0.07em] text-[#17171B] sm:text-6xl lg:text-7xl">
              Less money stress.
              <br />
              <span className="text-[#5948E8]">More life together.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-zinc-500 sm:text-base">
            The little things that make group saving feel organised, open and
            genuinely useful.
          </p>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const tone =
              feature.tone === "lavender"
                ? "bg-[#F0EDFF] text-[#5948E8]"
                : feature.tone === "peach"
                  ? "bg-[#FFF0E8] text-[#C16B42]"
                  : "bg-[#E8F5EE] text-[#347B58]";
            return (
              <motion.article
                key={feature.number}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: index * 0.1, duration: 0.55 }}
                className="group flex min-h-[330px] flex-col rounded-[1.6rem] border border-zinc-200/80 bg-[#FBFAF8] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#5948E8]/25 hover:shadow-[0_24px_60px_rgba(35,25,100,0.08)] sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-[0.15em] text-zinc-400">
                    {feature.number}
                  </span>
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}>
                    <Icon size={22} strokeWidth={1.8} />
                  </span>
                </div>
                <div className="mt-auto">
                  <h3 className="text-2xl font-semibold tracking-[-0.05em] text-[#17171B] sm:text-3xl">
                    {feature.title}
                  </h3>
                  <p className="mt-3 max-w-sm text-sm leading-7 text-zinc-500">
                    {feature.description}
                  </p>
                  <div className="mt-7 flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition group-hover:border-[#5948E8] group-hover:bg-[#5948E8] group-hover:text-white">
                    <ArrowUpRight size={16} />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProductShowcase() {
  return (
    <section
      id="product"
      className="relative overflow-hidden bg-[#211A52] px-5 py-24 text-white sm:px-8 sm:py-28 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="absolute -right-48 -top-48 h-[620px] w-[620px] rounded-full border border-white/[0.09]"
      />
      <div
        aria-hidden="true"
        className="absolute -right-24 -top-24 h-[380px] w-[380px] rounded-full border border-white/[0.09]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="max-w-xl">
          <Eyebrow index="03" light>
            Your money, in view
          </Eyebrow>
          <h2 className="mt-8 text-5xl font-semibold leading-[0.94] tracking-[-0.075em] sm:text-6xl lg:text-7xl">
            Your whole
            <br />
            circle. One
            <br />
            <span className="font-serif font-medium italic text-[#C2B9FF]">
              clear view.
            </span>
          </h2>
          <p className="mt-7 max-w-md text-sm leading-7 text-white/65 sm:text-base">
            Keep your groups, contributions and requests in one organised
            workspace. Less chasing updates, more time for the goal.
          </p>
          <div className="mt-9 space-y-3">
            {[
              "See group activity at a glance",
              "Follow shared contribution progress",
              "Keep requests and updates together",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-white/85">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-[#C2B9FF]">
                  <Check size={13} />
                </span>
                {item}
              </div>
            ))}
          </div>
          <Link
            href="/signup"
            className="mt-10 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#211A52] transition hover:-translate-y-1 hover:bg-[#EDEAFF]"
          >
            Explore ShareWallet <ArrowUpRight size={17} />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 28, rotate: 1.5 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          className="relative mx-auto w-full max-w-[720px]"
        >
          <div className="rounded-[1.7rem] border border-white/15 bg-white p-2 shadow-[0_40px_100px_rgba(0,0,0,0.3)] sm:p-3">
            <div className="overflow-hidden rounded-[1.1rem] bg-[#F8F8FC] text-zinc-900">
              <div className="flex h-11 items-center justify-between border-b border-zinc-100 bg-white px-4 sm:px-6">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#6B55F2]" />
                  <span className="text-[10px] font-bold tracking-tight sm:text-xs">
                    Sha<span className="text-[#5948E8]">r</span>e.Wallet
                  </span>
                </div>
                <span className="text-[9px] font-medium text-zinc-400 sm:text-[10px]">
                  YOUR SPACE
                </span>
              </div>

              <div className="grid min-h-[320px] grid-cols-1 sm:grid-cols-[150px_1fr] sm:min-h-[390px]">
                <aside className="hidden border-r border-zinc-100 bg-white p-4 sm:block">
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                    Workspace
                  </p>
                  <div className="mt-5 space-y-2">
                    {["Overview", "My groups", "Contributions", "Requests"].map(
                      (label, index) => (
                        <div
                          key={label}
                          className={`rounded-lg px-3 py-2.5 text-[10px] font-semibold ${
                            index === 0
                              ? "bg-[#F0EDFF] text-[#5948E8]"
                              : "text-zinc-500"
                          }`}
                        >
                          {label}
                        </div>
                      ),
                    )}
                  </div>
                  <div className="mt-8 rounded-xl bg-[#211A52] p-3 text-[9px] font-semibold text-white">
                    + New group
                  </div>
                </aside>

                <main className="p-4 sm:p-7">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-zinc-400">
                        Your overview
                      </p>
                      <h3 className="mt-1 text-lg font-semibold tracking-tight sm:text-2xl">
                        Your circle is growing.
                      </h3>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F0EDFF] text-[#5948E8]">
                      <Wallet size={17} />
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
                    {[
                      { label: "Total saved", value: "₹24,000" },
                      { label: "Active groups", value: "03" },
                      { label: "Open requests", value: "02" },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl border border-zinc-100 bg-white p-3 sm:p-4"
                      >
                        <p className="text-[8px] text-zinc-400 sm:text-[9px]">
                          {item.label}
                        </p>
                        <p className="mt-2 text-lg font-bold tracking-tight sm:text-2xl">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-7 flex items-center justify-between">
                    <h4 className="text-xs font-bold sm:text-sm">Your savings goals</h4>
                    <span className="text-[9px] font-semibold text-[#5948E8]">
                      View groups <ArrowRight className="ml-1 inline" size={11} />
                    </span>
                  </div>

                  <div className="mt-3 space-y-3">
                    {[
                      { name: "Goa getaway", amount: "₹18,000 of ₹30,000", pct: 60 },
                      { name: "Rainy day fund", amount: "₹6,000 of ₹10,000", pct: 60 },
                    ].map((item) => (
                      <div
                        key={item.name}
                        className="rounded-xl border border-zinc-100 bg-white p-3.5 sm:p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-[10px] font-bold sm:text-xs">{item.name}</p>
                            <p className="mt-1 text-[8px] text-zinc-400 sm:text-[9px]">
                              {item.amount}
                            </p>
                          </div>
                          <span className="text-[10px] font-bold text-[#5948E8]">
                            {item.pct}%
                          </span>
                        </div>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#EFEDF8]">
                          <div
                            className="h-full rounded-full bg-[#715FF0]"
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </main>
              </div>
            </div>
          </div>
          <div className="mx-auto h-3 w-[84%] rounded-b-xl bg-gradient-to-b from-zinc-300 to-zinc-500 shadow-xl" />
          <div className="absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-full border border-white/15 bg-[#332B70] px-4 py-3 text-xs font-semibold text-white shadow-xl sm:flex">
            <ShieldCheck size={15} className="text-[#C2B9FF]" />
            Built around trust
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="bg-[#F4F2ED] px-5 py-24 sm:px-8 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <Eyebrow index="04">Simple by design</Eyebrow>
            <h2 className="mt-7 max-w-md text-5xl font-semibold leading-[0.94] tracking-[-0.075em] text-[#17171B] sm:text-6xl lg:text-7xl">
              Three steps.
              <br />
              <span className="font-serif font-medium italic text-[#5948E8]">
                One shared
                <br />
                ambition.
              </span>
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-7 text-zinc-500 sm:text-base">
              No complicated setup. Start with the people who matter and take
              the first step towards something bigger.
            </p>
          </div>

          <div className="border-y border-zinc-300">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, x: 22 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: index * 0.1, duration: 0.55 }}
                className="grid gap-4 border-b border-zinc-300 py-7 last:border-b-0 sm:grid-cols-[76px_1fr_auto] sm:items-center sm:gap-7 sm:py-9"
              >
                <span className="text-4xl font-semibold tracking-[-0.08em] text-[#5948E8] sm:text-5xl">
                  {step.number}
                </span>
                <div>
                  <h3 className="text-xl font-semibold tracking-[-0.045em] text-[#17171B] sm:text-2xl">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
                    {step.description}
                  </p>
                </div>
                <span className="hidden h-11 w-11 items-center justify-center rounded-full border border-zinc-300 text-zinc-500 sm:flex">
                  <ArrowUpRight size={18} />
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCallToAction() {
  return (
    <section className="bg-[#F4F2ED] px-4 pb-5 sm:px-8 sm:pb-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#5948E8] px-6 py-14 text-white sm:px-10 sm:py-16 lg:px-16 lg:py-20">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-40 h-[420px] w-[420px] rounded-full border border-white/20"
        />
        <div
          aria-hidden="true"
          className="absolute -right-6 -top-24 h-[290px] w-[290px] rounded-full border border-white/20"
        />
        <div className="relative flex flex-col gap-9 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/80">
              <Sparkles size={13} /> Your next chapter starts here
            </div>
            <h2 className="mt-7 max-w-3xl text-5xl font-semibold leading-[0.94] tracking-[-0.075em] sm:text-6xl lg:text-7xl">
              Good things grow
              <br />
              when we{" "}
              <span className="font-serif font-medium italic">share.</span>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-white/75 sm:text-base">
              Gather your people. Set a goal. Make progress together.
            </p>
          </div>
          <Link
            href="/signup"
            className="inline-flex shrink-0 items-center justify-center gap-4 rounded-full bg-white px-6 py-4 text-sm font-bold text-[#211A52] transition hover:-translate-y-1 hover:bg-[#F0EDFF]"
          >
            Create your account <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function LandingSections() {
  return (
    <>
      <AboutSection />
      <FeatureSection />
      <ProductShowcase />
      <HowItWorks />
      <FinalCallToAction />
      <CinematicFooter />
    </>
  );
}
