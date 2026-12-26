"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const navbar = (
    <nav
      className={`
        z-[9999] flex items-center justify-between
        transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]
        ${
          scrolled
            ? "fixed top-3 left-3 right-3 sm:left-5 sm:right-5"
            : "relative mx-auto w-[90%] mt-1"
        }
      `}
    >
      {/* Logo + Navigation */}
      <div
        className={`
          flex items-center gap-5
          transition-all duration-700
          ease-[cubic-bezier(0.22,1,0.36,1)]
          ${
            scrolled
              ? "bg-white rounded-md px-4 py-2.5 shadow-md"
              : "bg-transparent px-0 py-0"
          }
        `}
      >
        <img
          src="/logo.png"
          alt="ShareWallet"
          className={`
            h-auto object-contain
            transition-all duration-700
            ease-[cubic-bezier(0.22,1,0.36,1)]
            ${scrolled ? "w-28 sm:w-36" : "w-28 sm:w-40"}
          `}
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
        className="
          group relative isolate overflow-hidden
          bg-black text-[#fafafa]
          px-4 sm:px-5 py-2.5
          text-sm sm:text-base font-medium
          transition-all duration-500 ease-out
          hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)]
          active:scale-[0.97]
        "
      >
        <span
          className="
            absolute inset-0 -z-10
            translate-y-full
            bg-[#fafafa]
            transition-transform duration-500 ease-out
            group-hover:translate-y-0
          "
        />

        <span className="
          relative z-10 inline-flex items-center gap-2
          transition-colors duration-500
          group-hover:text-[#171717]
        ">
          Get Started →
        </span>
      </button>
    </nav>
  );

  return (
    <>
      {/* Maintain original navbar space */}
      <div className="w-full h-[55px]">
        {(!mounted || !scrolled) && navbar}
      </div>

      {/* Smooth fixed navbar outside parent */}
      {mounted && scrolled && createPortal(navbar, document.body)}
    </>
  );
}