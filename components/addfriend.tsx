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
    <section className="flex h-full min-h-[190px] flex-col justify-between rounded-3xl border border-[#E5E7EB] bg-[#FFFFFF] p-5 text-[#171717] shadow-[0_18px_45px_rgba(20,16,45,0.08)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div><span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]"><UserPlus size={19} /></span><h2 className="mt-3 text-lg font-semibold">Grow your circle</h2><p className="mt-1 text-xs leading-5 text-zinc-500">Connect with friends using their unique customer ID.</p></div>
        <span className="rounded-full border border-[#E5E7EB] px-2.5 py-1 text-[10px] text-zinc-500">Invite</span>
      </div>
      <form className="mt-5 flex flex-col gap-2 sm:flex-row" onSubmit={handleAddingFriend}>
        <input aria-label="Friend customer ID" placeholder="Enter friend customer ID" className="min-w-0 flex-1 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-3 text-sm text-[#171717] outline-none transition placeholder:text-zinc-500 focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/20" value={coustumerId} onChange={(e) => setCoustumerId(e.target.value)} />

        <button disabled={mutation.isPending || !coustumerId.trim()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 py-3 text-sm font-semibold text-[#171717] transition hover:bg-[#166534] disabled:cursor-not-allowed disabled:opacity-50" type="submit">{mutation.isPending ? "Adding..." : "Add friend"} <ArrowUpRight size={15} /></button>
      </form>
    </section>
  );
}