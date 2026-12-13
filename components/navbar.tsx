"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";

const links = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Why ShareWallet", href: "#features" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="absolute left-1/2 top-5 z-50 w-[92%] max-w-[1380px] -translate-x-1/2 sm:top-7 sm:w-[90%]">
      <div className="flex h-[66px] items-center justify-between border-b border-neutral-200 bg-white/95 px-1 sm:px-3">
        <Link href="/" aria-label="ShareWallet home" onClick={closeMenu} className="shrink-0">
          <Image src="/logo.png" alt="ShareWallet" width={150} height={150} priority className="h-auto w-28 sm:w-32 md:w-[145px]" />
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex">
          {links.map((link) => <a key={link.href} href={link.href} className="text-[13px] font-medium text-neutral-500 transition-colors hover:text-black">{link.label}</a>)}
        </nav>
        <div className="hidden items-center gap-6 md:flex">
          <button onClick={() => router.push("/signin")} className="text-sm font-semibold text-neutral-800 transition-colors hover:text-neutral-500">Log in</button>
          <button onClick={() => router.push("/signup")} className="group inline-flex items-center gap-2 rounded-full bg-black px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5">
            Get started <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <button onClick={() => router.push("/signup")} className="rounded-full bg-black px-4 py-2.5 text-xs font-semibold text-white">Join now</button>
          <button type="button" aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)} className="flex h-10 w-10 items-center justify-center border border-neutral-200 text-black">
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <nav aria-label="Mobile navigation" className="mt-2 border border-neutral-200 bg-white p-3 md:hidden">
          {links.map((link) => <a key={link.href} href={link.href} onClick={closeMenu} className="block px-3 py-3 text-sm text-neutral-700 hover:bg-neutral-50">{link.label}</a>)}
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-neutral-100 pt-3">
            <button onClick={() => { closeMenu(); router.push("/signin"); }} className="border border-neutral-200 px-3 py-2.5 text-sm font-semibold">Log in</button>
            <button onClick={() => { closeMenu(); router.push("/signup"); }} className="bg-black px-3 py-2.5 text-sm font-semibold text-white">Create account</button>
          </div>
        </nav>
      )}
    </header>
  );
}
