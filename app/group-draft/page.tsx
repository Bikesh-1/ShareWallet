"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import LoginNavbar from "@/components/loginNavbar";
import { ArrowUpRight, MessageCircle, Users } from "lucide-react";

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
    <div className="min-h-screen bg-white">
      <LoginNavbar />
      <main className="mx-auto min-h-[calc(100vh-72px)] w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <div className="mb-8 flex flex-col gap-5 border-b border-stone-200 pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0"><p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-500">ShareWallet / Workspace</p><h1 className="font-serif text-4xl font-medium tracking-tight text-stone-950 sm:text-5xl">Group discussions</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-stone-500">A place to plan together, align on savings goals and agree on group terms before creating your circle.</p></div>
          <button onClick={() => router.push("/creategroup")} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"><MessageCircle size={16} /> Start a discussion <ArrowUpRight size={15} /></button>
        </div>
        {loading ? <div className="border-y border-stone-200 py-16 text-center text-sm text-stone-500">Loading discussions…</div> :
          drafts.length === 0 ? <div className="border-y border-dashed border-stone-300 px-6 py-16 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-700"><MessageCircle size={22} /></div><h2 className="mt-4 font-semibold text-stone-950">No group discussions yet</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-500">When a friend starts a discussion with you, it will appear here. Start one to plan your next savings group.</p></div> :
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {drafts.map((draft) => <article key={draft.id} className="flex min-w-0 flex-col border-y border-stone-200 bg-white px-1 py-5 transition-colors hover:border-stone-400">
              <div className="flex items-start justify-between gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-md bg-stone-100 text-stone-800"><Users size={19} /></div><span className={`rounded-md px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${draft.isFinalized ? "bg-stone-100 text-stone-600" : "bg-black text-white"}`}>{draft.isFinalized ? "Finalized" : "Open"}</span></div>
              <h2 className="mt-5 break-all font-serif text-2xl font-medium tracking-tight text-stone-950">Discussion {draft.draftCode}</h2>
              <p className="mt-1 text-sm text-stone-500">Started by {draft.creator?.userdetails?.name || "ShareWallet member"}</p>
              <p className="mt-3 text-xs text-stone-500">{draft.members.length} invited friend{draft.members.length === 1 ? "" : "s"} · {new Date(draft.createdAt).toLocaleDateString()}</p>
              <div className="mt-auto border-t border-stone-200 pt-4"><button onClick={() => router.push(`/group-draft/${draft.draftCode}`)} className="inline-flex w-full items-center justify-between rounded-md bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800">{draft.isFinalized ? "View discussion" : "Open discussion"} <ArrowUpRight size={16} /></button></div>
            </article>)}
          </div>}
      </main>
    </div>
  );
}
