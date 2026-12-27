"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import Grainient from "../../components/Grainient";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");

        try {
            const response = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to process your request.");
            }

            setMessage(data.message);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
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
                        colors={[
                            "#100b1f",
                            "#241344",
                            "#4f47ea",
                            "#7657f6",
                            "#a78bfa",
                        ]}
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
                            Account Recovery
                        </span>

                        <h1 className="font-anton text-5xl uppercase leading-tight tracking-tight text-white md:text-7xl">
                            A Fresh Start.
                            <br />
                            Secure Access.
                        </h1>

                        <p className="mt-6 max-w-md text-sm leading-relaxed text-white/70 md:text-base">
                            Forgot your password? No worries. We’ll help you get
                            back to your savings, your circle and everything
                            you’re building together.
                        </p>
                    </div>
                </div>
            </div>

            {/* Right form section */}
            <main className="relative z-10 flex min-h-screen w-full items-center justify-center px-6 py-10 sm:px-10 md:w-1/2 lg:px-14">
                <section className="w-full max-w-[480px] text-[#121212]">
                    <div className="mb-9">
                        <span className="text-[11px] font-semibold uppercase tracking-[3px] text-stone-400">
                            PASSWORD RECOVERY
                        </span>

                        <h1 className="mt-3 font-anton text-4xl uppercase tracking-wide sm:text-5xl">
                            Forgot Password.
                        </h1>

                        <p className="mt-3 text-sm leading-relaxed text-stone-500">
                            Enter the email address linked to your account and
                            we’ll send you a password reset link.
                        </p>
                    </div>

                    <form onSubmit={submit} className="w-full">
                        <div>
                            <label
                                htmlFor="forgot-email"
                                className="mb-2 block text-sm font-semibold"
                            >
                                Email Address
                            </label>

                            <input
                                id="forgot-email"
                                className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-stone-400 focus:border-black"
                                required
                                type="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                            />
                        </div>

                        {message && (
                            <p role="status" className="mt-4 text-sm text-emerald-600">
                                {message}
                            </p>
                        )}

                        {error && (
                            <p role="alert" className="mt-4 text-sm text-red-500">
                                {error}
                            </p>
                        )}

                        <button
                            disabled={loading}
                            type="submit"
                            className="mt-8 flex w-full items-center justify-center bg-black px-4 py-4 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? "Please wait..." : "Send Reset Link"}
                            {!loading && <ArrowUpRight className="ml-2" size={17} />}
                        </button>
                    </form>

                    <div className="mt-8 flex items-center justify-center gap-2 text-sm">
                        <span className="text-stone-500">
                            Remember your password?
                        </span>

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
