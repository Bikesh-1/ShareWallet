"use client";
import { useUserDetails } from "@/hooks/useUserDetails";
import { CalendarDays, CreditCard, UserRound, Wallet } from "lucide-react";

export default function Userdetails() {
  const { data: userdetails, isPending, isError, error } = useUserDetails();

  if (isPending) return <div className="h-72 animate-pulse border-y border-stone-200 bg-white" />;
  if (isError) return <p className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error.message}</p>;

  return (
    <section className="w-full border-y border-stone-200 bg-white px-4 py-5 text-stone-900 sm:px-5">
      <div className="flex items-center justify-between">
        <div><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]">Account overview</p><h2 className="mt-1 font-serif text-2xl">Your profile</h2></div>
        <UserRound size={18} className="text-stone-500" />
      </div>
      {userdetails ? (
        <>
          <div className="mt-5 border-y border-stone-200 py-4">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#171717]"><Wallet size={13} /> ShareWallet balance</div>
            <p className="mt-2 font-serif text-4xl tracking-tight text-stone-950">₹{Number(userdetails.user.walletBalance || 0).toLocaleString("en-IN")}</p>
            <p className="mt-1 text-xs text-stone-500">Money received from approved group requests</p>
          </div>
          <div className="space-y-0">
            <div className="flex items-center justify-between gap-3 border-b border-stone-200 py-3"><span className="flex items-center gap-2 text-xs text-stone-500"><UserRound size={13} /> Name</span><span className="truncate text-right text-xs font-semibold text-stone-900">{userdetails.name}</span></div>
            <div className="flex items-center justify-between gap-3 border-b border-stone-200 py-3"><span className="flex items-center gap-2 text-xs text-stone-500"><CreditCard size={13} /> Mobile</span><span className="text-right text-xs font-semibold text-stone-900">{userdetails.mobileNumber}</span></div>
            <div className="flex items-center justify-between gap-3 py-3"><span className="flex items-center gap-2 text-xs text-stone-500"><CalendarDays size={13} /> Date of birth</span><span className="text-right text-xs font-semibold text-stone-900">{userdetails.dateOfbirth ? new Date(userdetails.dateOfbirth).toLocaleDateString("en-IN") : "—"}</span></div>
          </div>
        </>
      ) : <p className="mt-6 text-sm text-stone-500">Profile details are not available yet.</p>}
    </section>
  );
}
