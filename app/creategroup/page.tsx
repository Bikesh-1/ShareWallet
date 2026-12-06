"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import LoginNavbar from "../../components/loginNavbar";
import { toast } from "sonner";
import { useFriendList } from "@/hooks/useFriendList";

export default function Creategroup() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [starting, setStarting] = useState(false);
  const [search, setSearch] = useState("");

  const { data: friends = [], isPending: loading } = useFriendList();

  const filteredFriends = useMemo(() => friends.filter(({ receiver }) =>
    (receiver.userdetails?.name || receiver.coustumerId).toLowerCase().includes(search.toLowerCase())
  ), [friends, search]);

  function toggleFriend(id: string) {
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  async function startDiscussion() {
    if (!selected.length) return toast.error("Select at least one friend to start a discussion.");
    try {
      setStarting(true);
      const res = await fetch("/api/group/drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberIds: selected }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to start discussion.");
      router.push(`/group-draft/${data.draft.draftCode}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to start discussion.");
      setStarting(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-white text-stone-950">
      <LoginNavbar />
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-72px)] w-full max-w-[1440px] items-center justify-center px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <section className="w-full overflow-hidden border-y border-stone-200 bg-white">
          <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
            <aside className="flex flex-col justify-between bg-black p-6 text-white sm:p-9 lg:min-h-[620px] lg:p-10">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-400">ShareWallet / New circle</p>
              <h1 className="mt-5 max-w-sm font-serif text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl">Start with your people.</h1>
              <p className="mt-5 max-w-md text-sm leading-7 text-stone-300">Select friends from your ShareWallet friend list. A private discussion will open first, so everyone can talk through the plan before the group is created.</p>
              <div className="mt-10 space-y-5 text-sm">
                <div className="flex gap-3"><span className="font-mono text-xs font-semibold text-stone-400">01</span><span>Add friends to the discussion</span></div>
                <div className="flex gap-3"><span className="font-bold text-[#6D5DFB]">02</span><span>Discuss contributions and repayment terms</span></div>
                <div className="flex gap-3"><span className="font-bold text-[#6D5DFB]">03</span><span>You finalize the details and create the group</span></div>
              </div>
              <p className="mt-10 border-t border-white/20 pt-5 text-xs leading-6 text-stone-400">No actual savings group or financial activity is created during this discussion.</p>
            </aside>
            <div className="p-5 sm:p-8 lg:p-10">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Step 01 / Invite</p><h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-stone-950">Choose your people</h2><p className="mt-2 text-sm leading-6 text-stone-500">Select friends to join the conversation before your group is created.</p></div>
                <span className="inline-flex w-fit rounded-md border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-700">{selected.length} selected</span>
              </div>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search friends..." className="mt-7 w-full rounded-md border border-stone-300 bg-white px-4 py-3.5 text-sm text-stone-950 outline-none transition placeholder:text-stone-400 focus:border-black focus:ring-1 focus:ring-black" />
              <div className="mt-4 max-h-[430px] min-h-[200px] space-y-1 overflow-y-auto pr-1">
                {loading ? <p className="py-12 text-center text-sm text-stone-500">Loading friends…</p> :
                  filteredFriends.length === 0 ? <p className="py-12 text-center text-sm text-stone-500">{friends.length ? "No friends match your search." : "Your friend list is empty. Add friends first, then come back here."}</p> :
                  filteredFriends.map(({ receiver }) => {
                    const name = receiver.userdetails?.name || receiver.coustumerId;
                    const checked = selected.includes(receiver.id);
                    return <button type="button" key={receiver.id} onClick={() => toggleFriend(receiver.id)} className={`flex w-full items-center gap-3 rounded-md border p-3.5 text-left transition ${checked ? "border-black bg-stone-50" : "border-stone-200 hover:border-stone-400"}`}>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-stone-100 text-sm font-semibold text-stone-700">{receiver.userdetails?.profilephoto ? <img src={receiver.userdetails.profilephoto} alt="" className="h-full w-full object-cover" /> : name.slice(0, 1).toUpperCase()}</span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-stone-950">{name}</span><span className="block text-xs text-stone-500">{receiver.coustumerId}</span></span>
                      <span className={`flex h-5 w-5 items-center justify-center rounded-sm border text-xs ${checked ? "border-black bg-black text-white" : "border-stone-300"}`}>{checked ? "✓" : ""}</span>
                    </button>;
                  })}
              </div>
              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-stone-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <button type="button" onClick={() => router.back()} className="rounded-md border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-50">Back</button>
                <button type="button" onClick={startDiscussion} disabled={starting || loading || !selected.length} className="rounded-md bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-40">{starting ? "Opening discussion..." : "Start discussion"}</button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
