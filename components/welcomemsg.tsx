"use client";
import { useUserDetails } from "@/hooks/useUserDetails";
import { Check, Clipboard, Sparkles } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";

export default function Welcomemsg() {
  const { data: userdetails, isPending, isError, error } = useUserDetails();
  const [copied, setCopied] = useState(false);

  if (isPending) return <div className="h-[168px] animate-pulse rounded-2xl bg-white" />;
  if (isError) return <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">{error.message}</p>;
  if (!userdetails) return <div className="rounded-2xl bg-white p-6 text-[#171717]">Complete your profile to get started.</div>;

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
    <section className="relative flex min-h-[168px] w-full items-center justify-between overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white px-5 py-5 text-[#171717] shadow-[0_8px_28px_rgba(0,0,0,0.045)] sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_88%_45%,rgba(255,107,53,0.12),transparent_42%)]" />
      <div className="relative z-10 min-w-0">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-700"><Sparkles size={11} /> Your ShareWallet</div>
        <p className="text-xs text-zinc-500">Welcome back,</p>
        <h1 className="mt-0.5 truncate text-[25px] font-semibold tracking-tight sm:text-[28px]">{userdetails.name}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
          <span>Customer ID</span>
          <span className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 font-mono text-xs text-[#171717]">{customerId}</span>
          <button type="button" onClick={copyId} aria-label="Copy customer ID" className="rounded-lg border border-[#E5E7EB] p-1.5 text-zinc-600 transition hover:bg-zinc-100">{copied ? <Check size={14} /> : <Clipboard size={14} />}</button>
        </div>
      </div>
      <div className="relative z-10 ml-2 hidden shrink-0 sm:block">
        <Image src="/wallet.png" alt="Digital wallet illustration" width={82} height={82} className="relative drop-shadow-[0_8px_14px_rgba(0,0,0,0.10)]" />
      </div>
    </section>
  );
}