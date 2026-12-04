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
    <section className="flex h-full min-h-[156px] flex-col justify-between border-y border-stone-200 bg-white p-5 text-zinc-900">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0EDFF] text-[#6D4DFE]"><UserPlus size={17} /></span>
        <div className="min-w-0 pt-0.5">
          <h2 className="font-serif text-xl font-medium tracking-tight">Grow your circle</h2>
          <p className="mt-1 text-xs leading-5 text-zinc-500">Add friends with their unique customer ID.</p>
        </div>
      </div>
      <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={handleAddingFriend}>
        <input aria-label="Friend customer ID" placeholder="Enter friend customer ID" className="min-w-0 flex-1 rounded-md border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-[#6D4DFE] focus:ring-2 focus:ring-[#6D4DFE]/10" value={coustumerId} onChange={(e) => setCoustumerId(e.target.value)} />
        <button disabled={mutation.isPending || !coustumerId.trim()} className="inline-flex items-center justify-center gap-2 rounded-md bg-black px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50" type="submit">{mutation.isPending ? "Adding..." : "Add friend"} <ArrowUpRight size={15} /></button>
      </form>
    </section>
  );
}