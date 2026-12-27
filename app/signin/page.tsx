
"use client";

import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import React, { useState } from "react";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import Grainient from "../../components/Grainient";

export default function Signin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (res?.error) {
                toast.error(res.error);
            } else {
                toast.success("Login Successful");
                router.push("/dashboard");
            }
        } catch {
            toast.error(
                "An unexpected error occurred. Please try again later."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen w-full overflow-x-hidden bg-[#fafafa] text-black flex items-center">

            {/* Left Section */}
            <div className="hidden md:flex h-screen w-1/2 items-center justify-center">
                <div className="relative w-full h-full min-h-[550px] bg-[#121212] overflow-hidden">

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

                    {/* Center Text */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-start px-8 pointer-events-none">

                        <span className="text-xs uppercase tracking-[4px] mb-6 bg-[#171717] text-white px-5 py-2.5">
                            Welcome Back to ShareWallet
                        </span>

                        <h1 className="text-white text-5xl md:text-7xl font-bold tracking-tight font-anton uppercase leading-tight">
                            Your Money.
                            <br />
                            Your Circle.
                        </h1>

                        <p className="text-white/70 text-sm md:text-base mt-6 max-w-md leading-relaxed">
                            Pick up where you left off. Manage your shared
                            savings, track contributions and stay connected
                            with your financial goals.
                        </p>

                    </div>
                </div>
            </div>

            {/* Right Section */}
            <div className="w-full md:w-1/2 min-h-screen">

                <main className="relative z-10 flex min-h-screen w-full items-center justify-center px-6 py-10 sm:px-10 lg:px-14">

                    <section className="w-full max-w-[480px] text-[#121212]">

                        {/* Heading */}
                        <div className="mb-9">

                            <span className="text-[11px] font-semibold uppercase tracking-[3px] text-stone-400">
                                WELCOME BACK
                            </span>

                            <h1 className="mt-3 text-4xl sm:text-5xl font-anton uppercase tracking-wide">
                                Sign In.
                            </h1>

                            <p className="mt-3 text-sm text-stone-500">
                                Sign in to continue managing your shared savings.
                            </p>

                        </div>

                        {/* Login Form */}
                        <form onSubmit={handleLogin} className="w-full">

                            {/* Email */}
                            <div>

                                <label
                                    htmlFor="signin-email"
                                    className="mb-2 block text-sm font-semibold"
                                >
                                    Email Address
                                </label>

                                <input
                                    id="signin-email"
                                    className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-stone-400 focus:border-black"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                    required
                                />

                            </div>

                            {/* Password */}
                            <div className="mt-5">

                                <label
                                    htmlFor="signin-password"
                                    className="mb-2 block text-sm font-semibold"
                                >
                                    Password
                                </label>

                                <div className="relative">

                                    <input
                                        id="signin-password"
                                        className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3.5 pr-11 text-sm outline-none transition placeholder:text-stone-400 focus:border-black"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        autoComplete="current-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword((value) => !value)
                                        }
                                        className="absolute inset-y-0 right-0 flex items-center px-3 text-stone-400 hover:text-black"
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                        aria-pressed={showPassword}
                                    >
                                        {showPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>

                                </div>

                            </div>

                            {/* Forgot Password */}
                            <div className="mt-3 flex justify-end">

                                <button
                                    type="button"
                                    onClick={() => router.push("/forgot-password")}
                                    className="text-xs font-medium text-stone-500 hover:text-black transition underline underline-offset-4"
                                >
                                    Forgot password?
                                </button>

                            </div>

                            {/* Submit */}
                            <button
                                disabled={loading}
                                className="mt-8 flex w-full items-center justify-center bg-black px-4 py-4 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
                                type="submit"
                            >
                                {loading ? "Please wait..." : "Sign In"}
                                {!loading && (
                                    <span className="ml-2">↗</span>
                                )}
                            </button>

                        </form>

                        {/* Sign Up */}
                        <div className="mt-8 flex items-center justify-center gap-2 text-sm">

                            <span className="text-stone-500">
                                Don't have an account?
                            </span>

                            <button
                                type="button"
                                className="font-bold text-black underline underline-offset-4 hover:text-stone-500 transition"
                                onClick={() => router.push("/signup")}
                            >
                                Create account
                            </button>

                        </div>

                        {/* Footer */}
                        <div className="mt-12 border-t border-stone-200 pt-5 text-center">

                            <p className="text-[10px] uppercase tracking-[2px] text-stone-400">
                                © 2026 ShareWallet. All rights reserved.
                            </p>

                        </div>

                    </section>

                </main>

            </div>

        </div>
    );
}
