
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function Section1() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>(".reveal-text");

      gsap.fromTo(
        words,
        {
          y: 120,
          opacity: 0,
          filter: "blur(10px)",
        },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          stagger: 0.3,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            end: "center center",
            scrub: 1,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const heading1 = "Small contributions.";
  const heading2 = "Bigger possibilities";

  return (
    <div
      ref={sectionRef}
      className="w-full min-h-screen bg-[#fafafa] flex items-center justify-center flex-col overflow-hidden relative uppercase font-anton font-bold text-5xl sm:text-6xl md:text-8xl lg:text-9xl text-[#121212] tracking-wide px-4"
    >

      {/* First Heading */}
      <h1 className="flex flex-wrap justify-center gap-x-[0.22em] overflow-hidden">
        {heading1.split(" ").map((word, i) => (
          <span key={i} className="inline-block overflow-hidden">
            <span className="reveal-text inline-block">
              {word}
            </span>
          </span>
        ))}
      </h1>

      {/* Second Heading */}
      <h1 className="flex flex-wrap justify-center gap-x-[0.22em] overflow-hidden">
        {heading2.split(" ").map((word, i) => (
          <span key={i} className="inline-block overflow-hidden">
            <span className="reveal-text inline-block">
              {word}
            </span>
          </span>
        ))}
      </h1>

    </div>
  );
}
