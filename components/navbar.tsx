
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;

      ticking = true;

      window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 30);
        ticking = false;
      });
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const navContent = (
    <>
      {/* Logo + Navigation */}
      <div
        className={`flex items-center gap-5 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]
          ${
            scrolled
              ? "bg-white rounded-md px-2 py-1 shadow-md"
              : "bg-transparent px-0 py-0"
          }`}
      >
        <img
          src="/logo.png"
          alt="ShareWallet"
          className={`h-auto object-contain transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]
            ${scrolled ? "w-28 sm:w-36" : "w-28 sm:w-40"}`}
        />

        <div className="hidden sm:flex items-center gap-5 text-sm sm:text-base font-medium">
          <a href="#trends" className="text-[#555] hover:text-black transition-colors duration-300">
            Trends
          </a>
          <a href="#faces" className="text-[#555] hover:text-black transition-colors duration-300">
            Faces
          </a>
          <a href="#agents" className="text-[#555] hover:text-black transition-colors duration-300">
            Agents
          </a>
          <a href="#pricing" className="text-[#555] hover:text-black transition-colors duration-300">
            Pricing
          </a>
        </div>
      </div>

      {/* Get Started Button */}
      <button
        className="group relative isolate overflow-hidden bg-black text-[#fafafa] px-4 sm:px-5 py-2 text-sm sm:text-base font-medium transition-all duration-500 ease-out hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)] active:scale-[0.97]"
      >
        <span className="absolute inset-0 -z-10 translate-y-full bg-[#fafafa] transition-transform duration-500 ease-out group-hover:translate-y-0" />

        <span className="relative z-10 inline-flex items-center gap-2 transition-colors duration-500 group-hover:text-[#171717]">
          Get Started →
        </span>
      </button>
    </>
  );

  return (
    <>
      {/* Original Navbar */}
      <div className="mx-auto flex h-[40px] w-[90%] items-center justify-between">
        <div className="flex items-center gap-5">
          <img
            src="/logo.png"
            alt="ShareWallet"
            className="h-auto w-28 object-contain sm:w-40"
          />

          <div className="hidden sm:flex items-center gap-5 text-sm sm:text-base font-medium">
            <a href="#trends" className="text-[#555] hover:text-black transition-colors duration-300">
              Trends
            </a>
            <a href="#faces" className="text-[#555] hover:text-black transition-colors duration-300">
              Faces
            </a>
            <a href="#agents" className="text-[#555] hover:text-black transition-colors duration-300">
              Agents
            </a>
            <a href="#pricing" className="text-[#555] hover:text-black transition-colors duration-300">
              Pricing
            </a>
          </div>
        </div>

        <button className="group relative isolate overflow-hidden bg-black text-[#fafafa] px-4 sm:px-5 py-2 text-sm sm:text-base font-medium transition-all duration-500 ease-out hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)] active:scale-[0.97]">
          <span className="absolute inset-0 -z-10 translate-y-full bg-[#fafafa] transition-transform duration-500 ease-out group-hover:translate-y-0" />

          <span className="relative z-10 inline-flex items-center gap-2 transition-colors duration-500 group-hover:text-[#171717]">
            Get Started →
          </span>
        </button>
      </div>

      {/* Floating Navbar */}
      {mounted &&
        createPortal(
          <nav
            aria-label="Floating navigation"
            aria-hidden={!scrolled}
            className={`pointer-events-none fixed inset-x-3 top-2 z-[9999] flex items-center justify-between sm:inset-x-5
              transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]
              motion-reduce:transition-none
              ${
                scrolled
                  ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none -translate-y-5 scale-[0.985] opacity-0"
              }`}
            style={{
              transformOrigin: "top center",
              willChange: "transform, opacity",
              transitionTimingFunction: EASE,
            }}
          >
            {navContent}
          </nav>,
          document.body
        )}
    </>
  );
}
