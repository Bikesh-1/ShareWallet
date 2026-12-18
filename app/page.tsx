import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Users, Wallet } from "lucide-react";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F5F5F5] text-black">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(0,0,0,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.12) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse 90% 80% at 50% 0%, black 35%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 90% 80% at 50% 0%, black 35%, transparent 100%)",
        }}
      />

      <header className="relative z-20 mx-auto flex h-[76px] w-[92%] max-w-[1380px] items-center justify-between border-b border-neutral-200 bg-white px-4 sm:h-[82px] sm:px-6">
        <Link href="/" aria-label="ShareWallet home" className="shrink-0">
          <Image src="/logo.png" alt="ShareWallet" width={170} height={170} priority className="h-auto w-[118px] sm:w-[145px]" />
        </Link>
        <div className="flex items-center gap-4 sm:gap-7">
          <Link href="/signin" className="text-[13px] font-semibold text-neutral-800 transition-colors hover:text-neutral-500 sm:text-sm">
            Log in
          </Link>
          <Link href="/signup" className="inline-flex items-center gap-2 rounded-full bg-black px-4 py-3 text-[12px] font-semibold text-white transition hover:bg-neutral-800 sm:px-6 sm:text-sm">
            Get started <ArrowUpRight size={15} />
          </Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto grid min-h-[calc(100svh-82px)] w-full max-w-[1240px] items-center gap-12 px-6 py-16 sm:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-12 lg:py-20">
        <div className="max-w-[650px]">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[1.5px] text-neutral-600">
            <span className="h-2 w-2 rounded-full bg-black" />
            Shared savings, made simple
          </div>

          <h1 className="text-[clamp(3.6rem,7.3vw,6.8rem)] font-extrabold leading-[0.94] tracking-[-0.085em] text-black">
            Save together.
            <br />
            <span className="text-neutral-400">Achieve more.</span>
          </h1>

          <p className="mt-7 max-w-[500px] text-[15px] leading-8 text-neutral-600 sm:text-[17px]">
            Bring your people and your money goals together. Create shared
            wallets, track contributions, and build a safety net as a team.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-3 rounded-full bg-black px-7 py-[17px] text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-neutral-800"
            >
              Create your shared wallet <ArrowUpRight size={17} />
            </Link>
            <Link
              href="/signin"
              className="inline-flex items-center justify-center rounded-full border border-neutral-300 bg-white px-7 py-[17px] text-sm font-semibold text-black transition hover:border-black"
            >
              I already have an account
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-[12px] font-medium text-neutral-500">
            <span className="inline-flex items-center gap-2"><Check size={15} className="text-black" /> Clear group contributions</span>
            <span className="inline-flex items-center gap-2"><Check size={15} className="text-black" /> Goals you build together</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[490px] lg:ml-auto">
          <div className="absolute -right-5 -top-8 h-40 w-40 rounded-full bg-neutral-200/70 blur-3xl" />
          <div className="relative border border-neutral-300 bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center bg-black text-white"><Wallet size={19} /></span>
                <div>
                  <p className="text-sm font-bold tracking-tight">Weekend getaway</p>
                  <p className="mt-0.5 text-[11px] text-neutral-500">Your shared wallet</p>
                </div>
              </div>
              <span className="border border-neutral-200 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-neutral-600">Group goal</span>
            </div>

            <div className="py-7">
              <p className="text-[11px] font-semibold uppercase tracking-[1.4px] text-neutral-500">Saved by your group</p>
              <div className="mt-2 flex items-end justify-between gap-3">
                <p className="text-[clamp(2.5rem,5vw,3.5rem)] font-extrabold leading-none tracking-[-0.07em]">₹24,800</p>
                <p className="pb-1 text-xs text-neutral-500">of ₹30,000</p>
              </div>
              <div className="mt-6 h-2 w-full bg-neutral-100">
                <div className="h-full w-[82.6%] bg-black" />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-neutral-500">
                <span>82% completed</span>
                <span>₹5,200 left</span>
              </div>
            </div>

            <div className="border-t border-neutral-200 pt-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-xs font-bold">Your group</p>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-neutral-500"><Users size={13} /> 4 members</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex -space-x-2">
                  {["A", "R", "S", "K"].map((person, index) => (
                    <span key={person} className="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-neutral-200 text-[11px] font-bold text-black" style={{ backgroundColor: ["#E5E5E5", "#D4D4D4", "#F0F0F0", "#CFCFCF"][index] }}>{person}</span>
                  ))}
                </div>
                <span className="text-[11px] font-medium text-neutral-500">Everyone is contributing</span>
              </div>
            </div>

            <div className="mt-6 bg-[#F5F5F5] p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold">Latest contribution</p>
                <span className="text-[10px] text-neutral-500">Just now</span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-black text-[10px] font-bold text-white">A</span>
                  <div><p className="text-[11px] font-semibold">Aarav</p><p className="text-[10px] text-neutral-500">Added to the group</p></div>
                </div>
                <p className="text-sm font-bold">+₹2,000</p>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-5 -z-10 h-full w-full border border-dashed border-neutral-400" />
        </div>
      </section>
    </main>
  );
}
