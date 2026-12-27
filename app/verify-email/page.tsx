"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { Mail, ArrowUpRight } from "lucide-react";
import Grainient from "../../components/Grainient";

function VerifyEmailContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email");
    const [loading, setLoading] = useState(false);

    async function resendEmail() {
        if (!email) {
            toast.error("Email not found.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/resend", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success(data.message);
            } else {
                toast.error(data.message || "Failed to resend email.");
            }
        } catch {
            toast.error("Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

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
                            Almost There
                        </span>

                        <h1 className="font-anton text-5xl uppercase leading-tight tracking-tight text-white md:text-7xl">
                            Check Your.
                            <br />
                            Inbox.
                        </h1>

                        <p className="mt-6 max-w-md text-sm leading-relaxed text-white/70 md:text-base">
                            One quick confirmation keeps your ShareWallet
                            account secure. Open the email we sent and verify
                            your address to get started.
                        </p>
                    </div>
                </div>
            </div>

            {/* Right email instructions */}
            <main className="relative z-10 flex min-h-screen w-full items-center justify-center px-6 py-10 sm:px-10 md:w-1/2 lg:px-14">
                <section className="w-full max-w-[480px] text-[#121212]">
                    <div className="mb-9">
                        <span className="text-[11px] font-semibold uppercase tracking-[3px] text-stone-400">
                            EMAIL VERIFICATION
                        </span>

                        <h1 className="mt-3 font-anton text-4xl uppercase tracking-wide sm:text-5xl">
                            Check Your Email.
                        </h1>

                        <p className="mt-3 text-sm leading-relaxed text-stone-500">
                            We’ve sent a verification link to the email address below.
                            Open your inbox and follow the link to activate your account.
                        </p>
                    </div>

                    <div className="flex items-start gap-4 border border-stone-200 bg-white p-5">
                        <div className="mt-0.5 shrink-0">
                            <Mail size={24} className="text-black" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-[2px] text-stone-400">
                                Verification email sent to
                            </p>
                            <p className="mt-2 break-all text-sm font-semibold text-black">
                                {email || "your email address"}
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 space-y-2 text-sm leading-relaxed text-stone-500">
                        <p>1. Check your inbox for the verification email.</p>
                        <p>2. If you don’t see it, check your spam folder.</p>
                        <p>3. Open the link to activate your account.</p>
                    </div>

                    <button
                        type="button"
                        onClick={resendEmail}
                        disabled={loading || !email}
                        className="mt-8 flex w-full items-center justify-center bg-black px-4 py-4 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Sending..." : "Resend Verification Email"}
                        {!loading && <ArrowUpRight className="ml-2" size={17} />}
                    </button>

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

export default function VerifyEmailPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-[#fafafa]">
                    <p className="text-sm text-stone-500">Loading...</p>
                </div>
            }
        >
            <VerifyEmailContent />
        </Suspense>
    );
}
