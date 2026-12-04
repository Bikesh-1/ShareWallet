"use client";
import { createFriend } from "@/services/friend.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, UserPlus } from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";

export default function Addfriend() {
  const [coustumerId, setCoustumerId] = useState("");
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: createFriend,
    onSuccess: (data) => {
      toast.success(data.message);
      setCoustumerId("");
      queryClient.invalidateQueries({ queryKey: ["friend"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const handleAddingFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coustumerId.trim()) return;
    mutation.mutate({ coustumerId: coustumerId.trim() });
  };

  return (
    <section className="flex h-full min-h-[168px] flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-5 text-[#171717] shadow-[0_8px_28px_rgba(0,0,0,0.045)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800"><UserPlus size={17} /></span>
          <div className="pt-0.5"><h2 className="text-[17px] font-semibold tracking-tight">Grow your circle</h2><p className="mt-1 text-xs leading-5 text-zinc-500">Connect with friends using their unique customer ID.</p></div>
        </div>
        <span className="rounded-full border border-[#E5E7EB] px-2.5 py-1 text-[10px] text-zinc-500">Invite</span>
      </div>
      <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={handleAddingFriend}>
        <input aria-label="Friend customer ID" placeholder="Enter friend customer ID" className="min-w-0 flex-1 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#171717] outline-none transition placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200" value={coustumerId} onChange={(e) => setCoustumerId(e.target.value)} />
        <button disabled={mutation.isPending || !coustumerId.trim()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50" type="submit">{mutation.isPending ? "Adding..." : "Add friend"} <ArrowUpRight size={15} /></button>
      </form>
    </section>
  );
}