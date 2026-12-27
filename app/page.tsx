"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

import Navbar from '@/components/navbar';
import Grainient from '../components/Grainient';
import Section1 from './Homepage/section-1';

export default function Home() {
  const heroRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray(".hero-word");

      gsap.fromTo(
        words,
        {
          y: "110%",
          opacity: 0,
          rotateX: -45,
        },
        {
          y: "0%",
          opacity: 1,
          rotateX: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power4.out",
          delay: 0.3,
        }
      );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center gap-6 overflow-x-clip bg-[#fafafa] p-3 sm:gap-8 sm:p-4 md:p-5">
      <Navbar />

      <div className="h-[calc(100svh-100px)] min-h-[520px] max-h-[900px] w-full overflow-hidden rounded-3xl bg-[#121212] sm:rounded-4xl">
        <div ref={heroRef} className="relative h-full w-full overflow-hidden rounded-2xl">
          <Grainient
            dpr={1}
            style={{ width: '100%', height: '100%' }}
            colors={["#100b1f", "#241344", "#4f47ea", "#7657f6", "#a78bfa"]}
            angle={55}
            flow={0.8}
            silk={0.35}
            grainAmount={0.08}
            type="linear"
            bands={1}
            softness={1}
            scale={1}
            speed={1}
            grainSize={1.2}
            grainAnimated
            contrast={1}
            saturation={1}
            variation={0}
            interactive
            stir={1}
            clickSwirl
            intro
            lightMode={false}
          />

          <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center text-white sm:px-5 md:px-10">
            <div className="flex w-full flex-col gap-2">
              <h1 className="flex flex-wrap justify-center gap-x-[0.22em] text-3xl font-anton uppercase leading-[1.08] tracking-wide min-[390px]:text-4xl sm:text-6xl md:text-7xl lg:text-8xl">
                {"Bringing People Together,".split(" ").map((word, i) => (
                  <span key={i} className="inline-block overflow-hidden">
                    <span className="hero-word inline-block">{word}</span>
                  </span>
                ))}
              </h1>

              <h1 className="flex flex-wrap justify-center gap-x-[0.22em] text-2xl font-anton uppercase leading-[1.12] tracking-wide min-[390px]:text-3xl sm:text-5xl md:text-6xl lg:text-7xl">
                {"One Savings Goal at a Time.".split(" ").map((word, i) => (
                  <span key={i} className="inline-block overflow-hidden">
                    <span className="hero-word inline-block">{word}</span>
                  </span>
                ))}
              </h1>
            </div>

            <p className="mt-4 max-w-2xl px-2 text-xs leading-relaxed text-white/80 min-[390px]:text-sm sm:mt-7 sm:text-base md:text-lg">
              Save together, support each other, and build financial security
              through shared savings and emergency funds.
            </p>

            <div className="mt-6 flex w-full flex-col items-stretch justify-center gap-3 min-[420px]:w-auto min-[420px]:flex-row min-[420px]:items-center sm:mt-9 sm:gap-4">
              <button className="group relative isolate overflow-hidden bg-[#171717] px-5 py-2.5 text-sm font-medium text-white transition-all duration-500 ease-out hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)] active:scale-[0.97] sm:text-base md:text-[17px]">
                <span className="absolute inset-0 -z-10 translate-y-full bg-[#fafafa] transition-transform duration-500 ease-out group-hover:translate-y-0" />
                <span className="relative z-10 transition-colors duration-500 group-hover:text-black">
                  Create your account
                </span>
              </button>

              <button className="group relative isolate overflow-hidden bg-[#fafafa] px-5 py-2.5 text-sm font-medium text-[#171717] transition-all duration-500 ease-out hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)] active:scale-[0.97] sm:text-base">
                <span className="absolute inset-0 -z-10 translate-y-full bg-[#171717] transition-transform duration-500 ease-out group-hover:translate-y-0" />
                <span className="relative z-10 transition-colors duration-500 group-hover:text-white">
                  How it works
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <Section1 />
    </div>
  );
}
