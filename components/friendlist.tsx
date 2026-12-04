"use client";
import { useFriendList } from "@/hooks/useFriendList";
import { Users, UserRound } from "lucide-react";

export default function FriendList() {
  const { data: FriendList = [], isPending, isError, error } = useFriendList();

  if (isPending) return <div className="h-44 animate-pulse border-y border-stone-200 bg-white" />;
  if (isError) return <p className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error.message}</p>;

  return (
    <section className="w-full border-y border-stone-200 bg-white px-4 py-5 sm:px-5">
      <div className="mb-3 flex items-end justify-between">
        <div><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Your network</p><h2 className="mt-1 font-serif text-2xl text-stone-950">Friends</h2></div>
        <span className="text-xs text-stone-500"><Users size={13} className="mr-1 inline" />{FriendList.length} connected</span>
      </div>
      {FriendList.length ? <div className="divide-y divide-stone-100">{FriendList.slice(0, 5).map((friend: any) => {
        const name = friend.receiver.userdetails?.name ?? "Profile not completed";
        return <div key={friend.receiver.coustumerId} className="flex items-center gap-3 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-semibold text-stone-800">{name.charAt(0).toUpperCase()}</span>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-stone-900">{name}</p><p className="truncate text-[10px] text-stone-500">{friend.receiver.coustumerId}</p></div>
          <UserRound size={14} className="shrink-0 text-stone-400" />
        </div>;
      })}</div> : <div className="py-6 text-center"><Users size={20} className="mx-auto text-stone-400" /><p className="mt-3 text-sm font-medium text-stone-900">Your circle starts here</p><p className="mt-1 text-xs text-stone-500">Add friends using their customer ID.</p></div>}
      {FriendList.length > 5 && <p className="mt-2 border-t border-stone-200 pt-3 text-center text-xs text-stone-500">Showing 5 of {FriendList.length} friends</p>}
    </section>
  );
}
