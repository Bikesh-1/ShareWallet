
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
    <div className="w-full min-h-screen bg-[#fafafa] flex items-center justify-center p-3 md:p-5 flex-col gap-8 overflow-x-hidden relative">

      <Navbar />

      <div className="w-full h-[90vh] min-h-[550px] bg-[#121212] rounded-4xl overflow-hidden">

        <div ref={heroRef} className="w-full h-full relative rounded-2xl overflow-hidden">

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

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-4 sm:px-5 md:px-10">

            <div className="flex flex-col gap-2 md:gap-2 w-full">

              {/* First Heading */}
              <h1 className="flex flex-wrap justify-center gap-x-[0.22em] text-4xl sm:text-6xl md:text-7xl lg:text-8xl uppercase font-anton leading-[1.05] tracking-wide">
                {"Bringing People Together,".split(" ").map((word, i) => (
                  <span key={i} className="inline-block overflow-hidden">
                    <span className="hero-word inline-block">
                      {word}
                    </span>
                  </span>
                ))}
              </h1>

              {/* Second Heading */}
              <h1 className="flex flex-wrap justify-center gap-x-[0.22em] text-3xl sm:text-5xl md:text-6xl lg:text-7xl uppercase font-anton leading-[1.1] tracking-wide">
                {"One Savings Goal at a Time.".split(" ").map((word, i) => (
                  <span key={i} className="inline-block overflow-hidden">
                    <span className="hero-word inline-block">
                      {word}
                    </span>
                  </span>
                ))}
              </h1>

            </div>

            {/* Description */}
            <p className="mt-5 sm:mt-7 max-w-2xl text-sm sm:text-base md:text-lg text-white/80 leading-relaxed px-2">
              Save together, support each other, and build financial security
              through shared savings and emergency funds.
            </p>

            {/* Buttons */}
            <div className="flex flex-col min-[400px]:flex-row items-center justify-center gap-4 mt-7 sm:mt-9 w-full sm:w-auto">

              <button className="group relative isolate overflow-hidden bg-[#171717] text-white px-5 py-2.5 text-sm sm:text-base md:text-[17px] font-medium transition-all duration-500 ease-out hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)] active:scale-[0.97]">
                <span className="absolute inset-0 -z-10 translate-y-full bg-[#fafafa] transition-transform duration-500 ease-out group-hover:translate-y-0" />
                <span className="relative z-10 transition-colors duration-500 group-hover:text-black">
                  Create your account
                </span>
              </button>

              <button className="group relative isolate overflow-hidden bg-[#fafafa] text-[#171717] px-5 py-2.5 font-medium transition-all duration-500 ease-out hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)] active:scale-[0.97] text-sm sm:text-base">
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
