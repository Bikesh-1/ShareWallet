"use client";
import { useUserDetails } from "@/hooks/useUserDetails";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Welcomemsg() {
  const { data: userdetails, isPending, isError, error } = useUserDetails();
  const [copied, setCopied] = useState(false);

  if (isPending) return <div className="h-[156px] animate-pulse rounded-2xl border border-zinc-200 bg-white" />;
  if (isError) return <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">{error.message}</p>;
  if (!userdetails) return <div className="rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-900">Complete your profile to get started.</div>;

  const customerId = userdetails.user.coustumerId;
  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(customerId);
      setCopied(true);
      toast.success("Customer ID copied");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy customer ID");
    }
  };

  return (
    <section className="flex min-h-[156px] w-full items-center rounded-2xl border border-zinc-200 bg-white px-5 py-5 text-zinc-900 sm:px-6">
      <div className="min-w-0">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">Your ShareWallet</p>
        <p className="text-sm text-zinc-500">Welcome back,</p>
        <h1 className="mt-0.5 truncate text-2xl font-semibold tracking-tight sm:text-[27px]">{userdetails.name}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-zinc-500">Customer ID</span>
          <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-zinc-800">{customerId}</span>
          <button type="button" onClick={copyId} aria-label="Copy customer ID" className="rounded-lg border border-zinc-200 p-2 text-zinc-600 transition hover:bg-zinc-100">{copied ? <Check size={14} /> : <Copy size={14} />}</button>
        </div>
      </div>
    </section>
  );
}