import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Users, Wallet } from "lucide-react";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F5F5F5] text-black">
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.15) 1px, transparent 1px)`,
          backgroundSize: "20px 20px",
          backgroundPosition: "0 0, 0 0",
          maskImage: `repeating-linear-gradient(to right,black 0px,black 3px,transparent 3px,transparent 8px),
                    repeating-linear-gradient(to bottom,black 0px,black 3px,transparent 3px,transparent 8px),
                    radial-gradient(ellipse 80% 80% at 0% 0%, #000 50%, transparent 90%)`,
          WebkitMaskImage: `repeating-linear-gradient(to right,black 0px,black 3px,transparent 3px,transparent 8px),repeating-linear-gradient(to bottom,black 0px,black 3px,transparent 3px,transparent 8px),radial-gradient(ellipse 80% 80% at 0% 0%, #000 50%, transparent 90%)`,
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
      />


      <header className="relative z-20 mx-auto mt-4 flex h-[52px] w-[92%] max-w-[1380px] items-center justify-between border-b border-neutral-200 bg-white px-3 sm:h-[64px] sm:px-6 rounded-2xl">
        {/* Logo */}
        <Link href="/" aria-label="ShareWallet home" className="shrink-0">
          <Image
            src="/logo.png"
            alt="ShareWallet"
            width={170}
            height={170}
            priority
            className="h-auto w-[125px] sm:w-[150px]"
          />
        </Link>

        {/* Navigation Actions */}
        <nav className="flex items-center gap-3 sm:gap-6">
          <Link
            href="/signin"
            className="text-sm font-medium text-neutral-700 transition-colors duration-200 hover:text-black"
          >
            Log in
          </Link>

          <Link
            href="/signup"
            className="group inline-flex items-center gap-2 rounded-full bg-black px-4 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-neutral-800 sm:px-6 sm:py-3 sm:text-sm"
          >
            Get started
            <ArrowUpRight
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </nav>
      </header>
      <div className="relative z-10 flex min-h-[calc(100vh-52px)] w-full flex-col items-center justify-center gap-6 px-3 sm:min-h-[calc(100vh-64px)] sm:px-6">
        <div>
          <h1 className="font-extrabold text-7xl text-black">
            Save <span className="text-[#4F47EA]">Together.</span>
            Grow <span className="text-[#4F47EA]">Together.</span>
          </h1>
        </div>
        <p className="mt-2 max-w-2xl text-center text-base leading-relaxed text-neutral-600 sm:text-lg">
          Make saving effortless with ShareWallet. Create groups, contribute together,
          and build a shared financial safety net with the people who matter most.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/signup"
            className="group inline-flex items-center gap-2 rounded-full bg-black px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-neutral-800"
          >
            Get Started
            <ArrowUpRight
              size={16}
              className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </Link>

          <Link
            href="#features"
            className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-7 py-3.5 text-sm font-semibold text-black transition-all duration-200 hover:border-black"
          >
            Learn More
            <ArrowUpRight size={16} />
          </Link>
        </div>

      </div>
    </main>
  );
}
