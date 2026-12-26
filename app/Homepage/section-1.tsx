
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function Section1() {
    const sectionRef = useRef(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(
                ".reveal-text",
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

    return (
        <div
            ref={sectionRef}
            className="w-full min-h-screen bg-[#fafafa] flex items-center justify-center flex-col overflow-hidden relative uppercase font-anton font-bold text-9xl text-[#121212] tracking-wide"
        >
            <h1 className="overflow-hidden">
                <span className="reveal-text inline-block">
                    Small contributions.
                </span>
            </h1>

            <h1 className="overflow-hidden">
                <span className="reveal-text inline-block">
                    Bigger possibilities
                </span>
            </h1>
        </div>
    );
}
