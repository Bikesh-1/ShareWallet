"use client"

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import Navbar from "../../components/navbar";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import Grainient from '../../components/Grainient';

export default function Signup() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleRegistration = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            toast.error("Passwords do not match. Please check and try again.");
            return;
        }
        if (password.length < 8) {
            toast.error("Password must be at least 8 characters long.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json();
            if (res.ok) {
                toast.success(data.message);
                router.push(`/verify-email?email=${encodeURIComponent(email)}`);
            } else {
                toast.error(data.message);
            }
        } catch {
            toast.error("An unexpected error occurred. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen w-full overflow-x-hidden bg-[#fafafa] text-black flex items-center">
            <div className="hidden h-screen w-1/2 items-center justify-center md:flex">
                <div className="relative w-full h-full min-h-[550px] bg-[#121212] overflow-hidden">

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

                    {/* Center Text */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-start px-8">
                        <span className=" text-xs uppercase tracking-[4px] mb-6 bg-[#171717] text-white px-5 py-2.5">
                            Welcome to ShareWallet
                        </span>

                        <h1 className="text-white text-5xl md:text-7xl font-anton uppercase leading-tight">
                            Start Saving.
                            <br />
                            Grow Together.
                        </h1>

                        <p className="text-white/70 text-sm md:text-base mt-6 max-w-md leading-relaxed">
                            Create your account and start building a smarter way
                            to save, contribute and achieve financial goals together.
                        </p>

                        

                    </div>

                </div>
            </div>
            <div className="min-h-screen w-full md:w-1/2">
                
<main className="relative z-10 flex min-h-screen w-full items-center justify-center px-6 py-10 sm:px-10 lg:px-14">
    <section className="w-full max-w-[480px] text-[#121212]">

        {/* Heading */}
        <div className="mb-9">
            <span className="text-[11px] font-semibold uppercase tracking-[3px] text-stone-400">
                GET STARTED
            </span>

            <h1 className="mt-3 text-4xl sm:text-5xl font-anton uppercase tracking-wide">
                Create Account.
            </h1>

            <p className="mt-3 text-sm text-stone-500">
                Start your journey towards smarter group savings.
            </p>
        </div>

        <form onSubmit={handleRegistration} className="w-full">

            {/* Email */}
            <div>
                <label htmlFor="signup-email" className="mb-2 block text-sm font-semibold">
                    Email Address
                </label>

                <input
                    id="signup-email"
                    className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-stone-400 focus:border-black"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                />
            </div>

            {/* Password Fields */}
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div className="min-w-0">
                    <label htmlFor="signup-password" className="mb-2 block text-sm font-semibold">
                        Password
                    </label>

                    <div className="relative">
                        <input
                            id="signup-password"
                            className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3.5 pr-11 text-sm outline-none transition placeholder:text-stone-400 focus:border-black"
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
                            minLength={8}
                            required
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword((value) => !value)}
                            className="absolute inset-y-0 right-0 flex items-center px-3 text-stone-400 hover:text-black"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    <p className="mt-2 text-[11px] text-stone-400">
                        Minimum 8 characters
                    </p>
                </div>

                <div className="min-w-0">
                    <label htmlFor="confirm-password" className="mb-2 block text-sm font-semibold">
                        Confirm Password
                    </label>

                    <div className="relative">
                        <input
                            id="confirm-password"
                            className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3.5 pr-11 text-sm outline-none transition placeholder:text-stone-400 focus:border-black"
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Re-enter password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            minLength={8}
                            required
                        />

                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword((value) => !value)}
                            className="absolute inset-y-0 right-0 flex items-center px-3 text-stone-400 hover:text-black"
                        >
                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    {confirmPassword.length > 0 && (
                        <p className={`mt-2 text-[11px] ${
                            password === confirmPassword
                                ? "text-emerald-600"
                                : "text-red-500"
                        }`}>
                            {password === confirmPassword
                                ? "Passwords match"
                                : "Passwords do not match"}
                        </p>
                    )}
                </div>
            </div>

            {/* Submit */}
            <button
                disabled={loading}
                className="mt-8 flex w-full items-center justify-center  bg-black px-4 py-4 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
                type="submit"
            >
                {loading ? "Creating account..." : "Create Account"}
                {!loading && <span className="ml-2">↗</span>}
            </button>

        </form>

        {/* Terms */}
        <p className="mt-6 text-center text-[11px] leading-5 text-stone-400">
            By creating an account, you agree to our{" "}
            <span className="text-black underline cursor-pointer">
                Terms of Service
            </span>{" "}
            and{" "}
            <span className="text-black underline cursor-pointer">
                Privacy Policy
            </span>.
        </p>

        {/* Sign In */}
        <div className="mt-8 flex items-center justify-center gap-2 text-sm">
            <span className="text-stone-500">
                Already have an account?
            </span>

            <button
                type="button"
                className="font-bold text-black underline underline-offset-4 hover:text-stone-500 transition"
                onClick={() => router.push("/signin")}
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

        </div>
    );
}
