"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Grainient from "@/components/Grainient";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (newPassword !== confirmPassword)
      return setError("New passwords do not match.");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Unable to change password.");
      setMessage(data.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-dvh w-full flex-col items-center justify-center bg-[#fafafa] p-3 text-[#171717] sm:p-4 md:p-5">
      <div className="grid min-h-[calc(100dvh-2.5rem)] w-full overflow-hidden rounded-3xl bg-[#fafafa] sm:rounded-4xl lg:grid-cols-2">
        {/* Left Section — Exact Home Hero Grainient Card */}
        <aside className="relative hidden overflow-hidden rounded-3xl bg-[#121212] sm:rounded-4xl lg:block">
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

          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-10 xl:p-14">
            <span className="w-fit bg-[#171717] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[4px] text-white">
              ShareWallet / Security
            </span>

            <div>
              <h1 className="font-anton text-5xl uppercase leading-[1.06] tracking-wide text-white xl:text-6xl">
                Keep Your
                <br />
                Account Secure.
              </h1>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-white/80 md:text-base">
                Use a strong, unique password to protect your shared savings
                groups, contributions, and personal details.
              </p>
            </div>

            <p className="text-[10px] uppercase tracking-[2px] text-white/50">
              © 2026 ShareWallet. All rights reserved.
            </p>
          </div>
        </aside>

        {/* Right Section — Clean Form Matching Hero Buttons */}
        <section className="flex w-full items-center justify-center px-4 py-10 sm:px-10 lg:px-14">
          <div className="w-full max-w-[460px]">
            <div className="mb-8">
              <span className="text-[11px] font-semibold uppercase tracking-[3px] text-stone-400">
                ACCOUNT SECURITY
              </span>
              <h2 className="mt-3 font-anton text-4xl uppercase tracking-wide text-[#171717] sm:text-5xl">
                Change Password.
              </h2>
              <p className="mt-3 text-sm text-stone-500">
                Confirm your current password before choosing a new one.
              </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#171717]">
                  Current password
                </label>
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3.5 text-sm text-[#171717] outline-none transition placeholder:text-stone-400 focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#171717]">
                  New password
                </label>
                <input
                  required
                  minLength={8}
                  maxLength={128}
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3.5 text-sm text-[#171717] outline-none transition placeholder:text-stone-400 focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#171717]">
                  Confirm new password
                </label>
                <input
                  required
                  minLength={8}
                  maxLength={128}
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3.5 text-sm text-[#171717] outline-none transition placeholder:text-stone-400 focus:border-black"
                />
              </div>

              {message && (
                <p
                  role="status"
                  className="rounded-lg bg-[#D8CCFF]/40 px-4 py-3 text-sm font-medium text-[#171717]"
                >
                  {message}
                </p>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
                >
                  {error}
                </p>
              )}

              {/* Hero-Matched Buttons */}
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="group relative isolate flex w-full items-center justify-center overflow-hidden border border-stone-200 bg-[#fafafa] px-5 py-3.5 text-sm font-medium text-[#171717] transition-all duration-500 ease-out hover:shadow-[0_8px_25px_rgba(0,0,0,0.12)] active:scale-[0.97] sm:w-auto sm:min-w-[120px]"
                >
                  <span className="absolute inset-0 -z-10 translate-y-full bg-[#171717] transition-transform duration-500 ease-out group-hover:translate-y-0" />
                  <span className="relative z-10 transition-colors duration-500 group-hover:text-white">
                    Go back
                  </span>
                </button>

                <button
                  disabled={loading}
                  type="submit"
                  className="group relative isolate flex w-full flex-1 items-center justify-center overflow-hidden bg-[#171717] px-5 py-3.5 text-sm font-medium text-white transition-all duration-500 ease-out hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="absolute inset-0 -z-10 translate-y-full bg-[#fafafa] transition-transform duration-500 ease-out group-hover:translate-y-0" />
                  <span className="relative z-10 transition-colors duration-500 group-hover:text-black">
                    {loading ? "Updating..." : "Update password"}
                  </span>
                </button>
              </div>
            </form>

            <div className="mt-8 border-t border-stone-200 pt-5 text-center">
              <Link
                href="/dashboard"
                className="text-xs font-semibold uppercase tracking-[2px] text-stone-400 transition hover:text-[#171717]"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}