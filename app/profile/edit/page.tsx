"use client";

import { FormEvent, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Grainient from "@/components/Grainient";

type Profile = { name: string; mobileNumber: string; dateOfbirth: string };

export default function EditProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>({
    name: "",
    mobileNumber: "",
    dateOfbirth: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const queryClient = useQueryClient();
  const {
    data: profileData,
    isPending: loading,
    error: profileQueryError,
  } = useQuery<Profile>({
    queryKey: ["profile-edit"],
    queryFn: async () => {
      const response = await fetch("/api/userdetails", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Unable to load profile.");
      return {
        name: data.userDetails?.name || "",
        mobileNumber: data.userDetails?.mobileNumber || "",
        dateOfbirth: data.userDetails?.dateOfbirth || "",
      };
    },
    staleTime: 60_000,
  });

  useEffect(() => {
    if (profileData) setProfile(profileData);
  }, [profileData]);

  useEffect(() => {
    if (profileQueryError) setError(profileQueryError.message);
  }, [profileQueryError]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const response = await fetch("/api/userdetails", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Unable to update profile.");
      setMessage(data.message);
      queryClient.setQueryData(["profile-edit"], profile);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="flex min-h-dvh w-full flex-col items-center justify-center bg-[#fafafa] p-3 text-[#171717] sm:p-4 md:p-5">
      <div className="grid min-h-[calc(100dvh-2.5rem)] w-full overflow-hidden rounded-3xl bg-[#fafafa] lg:grid-cols-2 sm:rounded-4xl">
        {/* Left Section — Exact Home Hero Grainient Card */}
        <aside className="relative hidden overflow-hidden rounded-3xl bg-[#121212] lg:block sm:rounded-4xl">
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
              ShareWallet / Profile
            </span>

            <div>
              <h1 className="font-anton text-5xl uppercase leading-[1.06] tracking-wide text-white xl:text-6xl">
                Keep Your
                <br />
                Profile Updated.
              </h1>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-white/80 md:text-base">
                Make sure your name, mobile number, and date of birth stay
                accurate across all your savings groups.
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
                ACCOUNT SETTINGS
              </span>
              <h2 className="mt-3 font-anton text-4xl uppercase tracking-wide text-[#171717] sm:text-5xl">
                Edit Profile.
              </h2>
              <p className="mt-3 text-sm text-stone-500">
                Update your personal details below.
              </p>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-3.5 w-24 animate-pulse rounded bg-black/10" />
                    <div className="h-12 w-full animate-pulse rounded-lg bg-black/5" />
                  </div>
                ))}
                <div className="mt-4 h-12 w-full animate-pulse bg-black/10" />
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#171717]">
                    Full name
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={80}
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({ ...profile, name: e.target.value })
                    }
                    placeholder="Enter your full name"
                    className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3.5 text-sm text-[#171717] outline-none transition placeholder:text-stone-400 focus:border-black"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#171717]">
                    Mobile number
                  </label>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    value={profile.mobileNumber}
                    onChange={(e) =>
                      setProfile({ ...profile, mobileNumber: e.target.value })
                    }
                    placeholder="9876543210"
                    className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3.5 text-sm text-[#171717] outline-none transition placeholder:text-stone-400 focus:border-black"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#171717]">
                    Date of birth
                  </label>
                  <input
                    required
                    type="date"
                    max={new Date().toISOString().slice(0, 10)}
                    value={profile.dateOfbirth}
                    onChange={(e) =>
                      setProfile({ ...profile, dateOfbirth: e.target.value })
                    }
                    className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3.5 text-sm text-[#171717] outline-none transition focus:border-black"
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
                  <Link
                    href="/dashboard"
                    className="group relative isolate flex w-full items-center justify-center overflow-hidden border border-stone-200 bg-[#fafafa] px-5 py-3.5 text-sm font-medium text-[#171717] transition-all duration-500 ease-out hover:shadow-[0_8px_25px_rgba(0,0,0,0.12)] active:scale-[0.97] sm:w-auto sm:min-w-[120px]"
                  >
                    <span className="absolute inset-0 -z-10 translate-y-full bg-[#171717] transition-transform duration-500 ease-out group-hover:translate-y-0" />
                    <span className="relative z-10 transition-colors duration-500 group-hover:text-white">
                      Back
                    </span>
                  </Link>

                  <button
                    disabled={saving}
                    type="submit"
                    className="group relative isolate flex w-full flex-1 items-center justify-center overflow-hidden bg-[#171717] px-5 py-3.5 text-sm font-medium text-white transition-all duration-500 ease-out hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span className="absolute inset-0 -z-10 translate-y-full bg-[#fafafa] transition-transform duration-500 ease-out group-hover:translate-y-0" />
                    <span className="relative z-10 transition-colors duration-500 group-hover:text-black">
                      {saving ? "Saving..." : "Save changes"}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}