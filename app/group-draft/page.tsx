"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import LoginNavbar from "@/components/loginNavbar";
import { ArrowUpRight, MessageCircle, Users } from "lucide-react";
import Grainient from "@/components/Grainient";

type Draft = {
  id: string;
  draftCode: string;
  isFinalized: boolean;
  createdAt: string;
  creator?: { userdetails?: { name?: string | null } | null };
  members: Array<{ user: { id: string; userdetails?: { name?: string | null } | null } }>;
};

export default function GroupDraftsPage() {
  const router = useRouter();
  const { data: drafts = [], isPending: loading, isError, error } = useQuery({
    queryKey: ["group-drafts"],
    queryFn: async (): Promise<Draft[]> => {
      const res = await fetch("/api/group/drafts", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to load discussions.");
      return data.drafts || [];
    },
    staleTime: 2_000,
    refetchInterval: 5_000,
    refetchIntervalInBackground: false,
  });

  if (isError) console.error("GROUP DRAFTS QUERY ERROR:", error);

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <LoginNavbar />
      <main className="mx-auto min-h-[calc(100vh-72px)] w-full max-w-360 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">





        <section className="relative isolate overflow-hidden rounded-xl bg-[#121212] text-white m-4">
          <div className="absolute inset-0 -z-10 opacity-90">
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
              speed={0.35}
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
          </div>
          <div className="relative grid gap-6 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">ShareWallet / Workspace</p>
              <p className="mt-3 font-anton text-4xl tracking-wide text-white sm:text-5xl uppercase">Group discussions</p>
              <p className="mt-2 text-xs text-white/65">A place to plan together, align on savings goals and agree on group terms before creating your circle.</p>
            </div>
            <div className="border-t border-white/20 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">

              <p className="mt-2 font-anton text-lg font-semibold tracking-wide text-white"></p>
              <button
                onClick={() => router.push("/creategroup")}
                className="inline-flex shrink-0 items-center justify-center gap-2 bg-white px-5 py-3 text-sm font-medium text-black transition hover:bg-stone-800">
                <MessageCircle size={16} /> Start a discussion <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </section>



        {loading ? (
  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
    {[...Array(3)].map((_, i) => (
      <div
        key={i}
        className="flex h-60 animate-pulse flex-col rounded-2xl border border-black/10 bg-[#fafafa] p-5"
      >
        <div className="flex items-center justify-between">
          <div className="h-10 w-10 rounded-xl bg-black/5" />
          <div className="h-6 w-16 rounded-full bg-black/5" />
        </div>
        <div className="mt-6 h-6 w-3/4 rounded-md bg-black/10" />
        <div className="mt-2 h-4 w-1/2 rounded-md bg-black/5" />
        <div className="mt-auto h-11 w-full rounded-xl bg-black/10" />
      </div>
    ))}
  </div>
) : drafts.length === 0 ? (
  <div className="rounded-2xl border border-dashed border-black/20 bg-[#fafafa] px-6 py-20 text-center">
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#D8CCFF] text-[#171717]">
      <MessageCircle size={22} />
    </div>
    <h2 className="mt-5 font-anton text-2xl uppercase tracking-wide text-[#171717]">
      No group discussions yet
    </h2>
    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#171717]/60">
      When a friend starts a discussion with you, it will appear here. Start one
      to plan your next savings group.
    </p>
  </div>
) : (
  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
    {drafts.map((draft) => (
      <article
        key={draft.id}
        className="group flex min-w-0 flex-col rounded-2xl border border-black/10 bg-[#fafafa] p-5 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#D8CCFF] hover:shadow-[0_12px_28px_rgba(23,23,23,0.06)]"
      >
        {/* Top row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D8CCFF]/50 text-[#171717] transition-colors duration-300 group-hover:bg-[#D8CCFF]">
            <Users size={19} />
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
              draft.isFinalized
                ? "bg-black/5 text-[#171717]/60"
                : "bg-[#171717] text-[#fafafa]"
            }`}
          >
            {!draft.isFinalized && (
              <span className="h-1.5 w-1.5 rounded-full bg-[#D8CCFF]" />
            )}
            {draft.isFinalized ? "Finalized" : "Open"}
          </span>
        </div>

        {/* Heading */}
        <h2 className="mt-6 break-all font-anton text-2xl uppercase leading-none tracking-wide text-[#171717]">
          {draft.draftCode}
        </h2>

        {/* Creator */}
        <p className="mt-2 text-sm text-[#171717]/60">
          Started by{" "}
          <span className="font-medium text-[#171717]">
            {draft.creator?.userdetails?.name || "ShareWallet member"}
          </span>
        </p>

        {/* Meta */}
        <p className="mt-4 text-xs font-medium text-[#171717]/50">
          {draft.members.length} invited friend
          {draft.members.length === 1 ? "" : "s"} ·{" "}
          {new Date(draft.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </p>

        {/* CTA Button — matching your hero slide-up effect */}
        <div className="mt-auto border-t border-black/8 pt-4">
          <button
            onClick={() => router.push(`/group-draft/${draft.draftCode}`)}
            className={`group/btn relative isolate inline-flex w-full items-center justify-between overflow-hidden rounded-xl px-4 py-3 text-sm font-medium transition-all duration-500 ease-out active:scale-[0.98] ${
              draft.isFinalized
                ? "bg-black/5 text-[#171717] hover:text-white"
                : "bg-[#171717] text-[#fafafa] hover:text-[#171717]"
            }`}
          >
            <span
              className={`absolute inset-0 -z-10 translate-y-full transition-transform duration-500 ease-out group-hover/btn:translate-y-0 ${
                draft.isFinalized ? "bg-[#171717]" : "bg-[#D8CCFF]"
              }`}
            />
            <span className="relative z-10">
              {draft.isFinalized ? "View discussion" : "Open discussion"}
            </span>
            <ArrowUpRight
              size={16}
              className="relative z-10 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
            />
          </button>
        </div>
      </article>
    ))}
  </div>
)}
      </main>
    </div>
  );
}
