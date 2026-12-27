"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function Section1() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const tickerRef = useRef<HTMLDivElement>(null);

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

  // Infinite Scroller Animation
  useEffect(() => {
    const ticker = tickerRef.current;
    if (!ticker) return;

    const animation = gsap.to(ticker, {
      xPercent: -50,
      duration: 25,
      ease: "none",
      repeat: -1,
    });

    return () => {
      animation.kill();
    };
  }, []);

  const heading1 = "Small contributions.";
  const heading2 = "Bigger possibilities";

  const tickerItems = [
    { emoji: "💰", text: "Save Together" },
    { emoji: "🎯", text: "Shared Goals" },
    { emoji: "🚨", text: "Emergency Funds" },
    { emoji: "📊", text: "Track Contributions" },
    { emoji: "🤝", text: "Built on Trust" },
  ];

  return (
    <div
      ref={sectionRef}
      className="w-full min-h-screen bg-[#fafafa] flex items-center justify-center flex-col overflow-hidden relative uppercase font-anton font-bold text-5xl sm:text-6xl md:text-8xl lg:text-9xl text-[#121212] tracking-wide px-4"
    >
      <div className="absolute bottom-12 left-0 w-full overflow-hidden">
        <p className="text-sm font-sans font-normal normal-case text-[#777] text-center mb-6">
          Everything you need to save better, together.
        </p>

        <div ref={tickerRef} className="flex w-max items-center">
          {[0, 1].map((group) => (
            <div key={group} className="flex shrink-0 items-center gap-16 md:gap-24 pr-16 md:pr-24 justify-center p-2 ">
              {tickerItems.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 whitespace-nowrap"
                >
                  <span className="text-4xl md:text-5xl">
                    {item.emoji}
                  </span>

                  <span className=" font-sans font-semibold text-2xl md:text-4xl tracking-tight text-[#777] normal-case">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div> 




        
      </div>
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

      {/* Infinite Scroller */}
      
    </div>
  );
}