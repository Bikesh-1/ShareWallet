"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, CheckCircle2, XCircle, ArrowUpRight } from "lucide-react";
import Grainient from "../../components/Grainient";

function VerifyAccountContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
    const [message, setMessage] = useState("Verifying your email...");

    useEffect(() => {
        async function verifyEmail() {
            if (!token) {
                setStatus("error");
                setMessage("Invalid verification link.");
                return;
            }

            try {
                const res = await fetch("/api/verify", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ token }),
                });

                const data = await res.json();

                if (res.ok) {
                    setStatus("success");
                    setMessage(data.message);
                    setTimeout(() => router.push("/signin"), 2500);
                } else {
                    setStatus("error");
                    setMessage(data.message || "Verification failed.");
                }
            } catch {
                setStatus("error");
                setMessage("Something went wrong.");
            }
        }

        verifyEmail();
    }, [token, router]);

    return (
        <div className="relative flex min-h-screen w-full items-center overflow-x-hidden bg-[#fafafa] text-black">
            {/* Left visual section — same look as sign in and sign up */}
            <div className="hidden h-screen w-1/2 items-center justify-center md:flex">
                <div className="relative h-full min-h-[550px] w-full overflow-hidden bg-[#121212]">
                    <Grainient
                        dpr={1}
                        style={{ width: "100%", height: "100%" }}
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

                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-start">
                        <span className="mb-6 bg-[#171717] px-5 py-2.5 text-xs uppercase tracking-[4px] text-white">
                            One Last Step
                        </span>

                        <h1 className="font-anton text-5xl uppercase leading-tight tracking-tight text-white md:text-7xl">
                            Verify.
                            <br />
                            Get Started.
                        </h1>

                        <p className="mt-6 max-w-md text-sm leading-relaxed text-white/70 md:text-base">
                            Confirm your email address to secure your account
                            and start saving, contributing and growing together
                            with ShareWallet.
                        </p>
                    </div>
                </div>
            </div>

            {/* Right status section */}
            <main className="relative z-10 flex min-h-screen w-full items-center justify-center px-6 py-10 sm:px-10 md:w-1/2 lg:px-14">
                <section className="w-full max-w-[480px] text-[#121212]">
                    <div className="mb-9">
                        <span className="text-[11px] font-semibold uppercase tracking-[3px] text-stone-400">
                            ACCOUNT VERIFICATION
                        </span>

                        <h1 className="mt-3 font-anton text-4xl uppercase tracking-wide sm:text-5xl">
                            {status === "loading"
                                ? "Verifying Email."
                                : status === "success"
                                    ? "You're Verified."
                                    : "Verification Failed."}
                        </h1>

                        <p className="mt-3 text-sm leading-relaxed text-stone-500">
                            {status === "loading"
                                ? "Please wait while we confirm your email address."
                                : status === "success"
                                    ? "Your email address has been successfully verified. You can now sign in to your account."
                                    : "We couldn't verify your email address. The link may be invalid or expired."}
                        </p>
                    </div>

                    <div className="flex items-start gap-4 border border-stone-200 bg-white p-5">
                        <div className="mt-0.5 shrink-0">
                            {status === "loading" && (
                                <Loader2 className="animate-spin text-black" size={25} />
                            )}
                            {status === "success" && (
                                <CheckCircle2 className="text-emerald-600" size={25} />
                            )}
                            {status === "error" && (
                                <XCircle className="text-red-500" size={25} />
                            )}
                        </div>

                        <div>
                            <p className="text-sm font-semibold">
                                {status === "loading"
                                    ? "Checking your account"
                                    : status === "success"
                                        ? "Email verified successfully"
                                        : "We couldn't complete verification"}
                            </p>
                            <p role={status === "error" ? "alert" : "status"} className="mt-1 text-sm leading-relaxed text-stone-500">
                                {message}
                            </p>
                        </div>
                    </div>

                    {status === "success" && (
                        <button
                            type="button"
                            onClick={() => router.push("/signin")}
                            className="mt-8 flex w-full items-center justify-center bg-black px-4 py-4 text-sm font-semibold text-white transition hover:bg-stone-800"
                        >
                            Continue to Sign In
                            <ArrowUpRight className="ml-2" size={17} />
                        </button>
                    )}

                    {status === "error" && (
                        <div className="mt-8 space-y-3">
                            <button
                                type="button"
                                onClick={() => router.push("/verify-email")}
                                className="flex w-full items-center justify-center bg-black px-4 py-4 text-sm font-semibold text-white transition hover:bg-stone-800"
                            >
                                Resend Verification Email
                                <ArrowUpRight className="ml-2" size={17} />
                            </button>

                            <button
                                type="button"
                                onClick={() => router.push("/signup")}
                                className="w-full border border-stone-200 bg-white px-4 py-3.5 text-sm font-semibold text-black transition hover:bg-stone-100"
                            >
                                Back to Sign Up
                            </button>
                        </div>
                    )}

                    <div className="mt-8 flex items-center justify-center gap-2 text-sm">
                        <span className="text-stone-500">Already verified?</span>
                        <button
                            type="button"
                            onClick={() => router.push("/signin")}
                            className="font-bold text-black underline underline-offset-4 transition hover:text-stone-500"
                        >
                            Sign in
                        </button>
                    </div>

                    <div className="mt-12 border-t border-stone-200 pt-5 text-center">
                        <p className="text-[10px] uppercase tracking-[2px] text-stone-400">
                            © 2026 ShareWallet. All rights reserved.
                        </p>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default function VerifyAccountPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-[#fafafa]">
                    <Loader2 className="animate-spin text-black" size={40} />
                </div>
            }
        >
            <VerifyAccountContent />
        </Suspense>
    );
}
