"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useFriendList } from "@/hooks/useFriendList";
import { Search, Check, ArrowUpRight } from "lucide-react";
import Grainient from "../../components/Grainient";

export default function Creategroup() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [starting, setStarting] = useState(false);
  const [search, setSearch] = useState("");

  const { data: friends = [], isPending: loading } = useFriendList();

  const filteredFriends = useMemo(
    () =>
      friends.filter(({ receiver }) =>
        (receiver.userdetails?.name || receiver.coustumerId)
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [friends, search]
  );

  function toggleFriend(id: string) {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  async function startDiscussion() {
    if (!selected.length)
      return toast.error("Select at least one friend to start a discussion.");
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
      toast.error(
        error instanceof Error ? error.message : "Unable to start discussion."
      );
      setStarting(false);
    }
  }

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#fafafa] p-3 text-[#121212] sm:p-4 md:p-5">
      <div className="grid min-h-0 flex-1 w-full overflow-hidden rounded-3xl bg-[#fafafa] sm:rounded-4xl lg:grid-cols-2">
        {/* Left Section — Rounded Full-Height Grainient Panel */}
        <aside className="relative hidden min-h-0 overflow-hidden rounded-3xl bg-[#121212] sm:rounded-4xl lg:flex">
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
            speed={1}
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

          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-8 xl:p-12">
            <span className="w-fit bg-[#171717] px-4 py-2 text-[10px] font-medium uppercase tracking-[4px] text-white">
              ShareWallet / New Circle
            </span>

            <div>
              <h1 className="font-anton text-4xl uppercase leading-tight tracking-tight text-white xl:text-6xl">
                Start With
                <br />
                Your People.
              </h1>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
                Select friends from your ShareWallet friend list. A private
                discussion opens first so everyone can align on the plan before
                the group goes live.
              </p>

              <div className="mt-7 space-y-3 text-sm text-white/90">
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-[#171717] font-mono text-[10px] font-semibold text-white">
                    01
                  </span>
                  <span>Add friends to the private discussion</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-[#171717] font-mono text-[10px] font-semibold text-[#D8CCFF]">
                    02
                  </span>
                  <span>Discuss contributions and repayment terms</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-[#171717] font-mono text-[10px] font-semibold text-[#D8CCFF]">
                    03
                  </span>
                  <span>Finalize details and launch the group</span>
                </div>
              </div>
            </div>

            <p className="border-t border-white/15 pt-4 text-xs leading-5 text-white/55">
              No actual savings group or financial activity is created during
              this discussion.
            </p>
          </div>
        </aside>

        {/* Right Section — Zero-Scroll Flex Layout */}
        <main className="flex min-h-0 w-full flex-col justify-between px-4 py-6 sm:px-8 lg:px-12 lg:py-8">
          <div className="mx-auto flex min-h-0 w-full max-w-[520px] flex-1 flex-col">
            {/* Fixed Heading */}
            <div className="flex shrink-0 items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[3px] text-stone-400">
                  STEP 01 / INVITE
                </span>
                <h2 className="mt-1.5 font-anton text-3xl uppercase tracking-wide sm:text-4xl">
                  Choose People.
                </h2>
                <p className="mt-1 text-xs text-stone-500 sm:text-sm">
                  Select friends to join the conversation before creating your
                  group.
                </p>
              </div>

              <span className="shrink-0 bg-[#171717] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[1.5px] text-white">
                {selected.length} selected
              </span>
            </div>

            {/* Fixed Search Input */}
            <div className="relative mt-5 shrink-0">
              <Search
                size={15}
                className="pointer-events-none absolute inset-y-0 left-3.5 my-auto text-stone-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search friends by name or ID..."
                className="w-full rounded-lg border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-sm text-[#121212] outline-none transition placeholder:text-stone-400 focus:border-black"
              />
            </div>

            {/* Internal Scrollable Friend List ONLY */}
            <div className="mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
              {loading ? (
                <div className="space-y-2">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className="flex h-[60px] animate-pulse items-center gap-3 rounded-lg border border-stone-200 bg-white p-3"
                    >
                      <div className="h-9 w-9 rounded-lg bg-stone-200/70" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3 w-1/3 rounded bg-stone-200/70" />
                        <div className="h-2.5 w-1/4 rounded bg-stone-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredFriends.length === 0 ? (
                <div className="flex h-full min-h-[140px] items-center justify-center rounded-lg border border-dashed border-stone-300 bg-white px-6 text-center">
                  <p className="text-sm text-stone-500">
                    {friends.length
                      ? "No friends match your search."
                      : "Your friend list is empty. Add friends first, then come back here."}
                  </p>
                </div>
              ) : (
                filteredFriends.map(({ receiver }) => {
                  const name =
                    receiver.userdetails?.name || receiver.coustumerId;
                  const checked = selected.includes(receiver.id);

                  return (
                    <button
                      type="button"
                      key={receiver.id}
                      onClick={() => toggleFriend(receiver.id)}
                      className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-all ${
                        checked
                          ? "border-black bg-white shadow-[0_3px_10px_rgba(0,0,0,0.05)]"
                          : "border-stone-200 bg-white hover:border-stone-400"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg text-xs font-semibold ${
                          checked
                            ? "bg-[#D8CCFF] text-[#171717]"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {receiver.userdetails?.profilephoto ? (
                          <img
                            src={receiver.userdetails.profilephoto}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          name.slice(0, 1).toUpperCase()
                        )}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-[#121212]">
                          {name}
                        </span>
                        <span className="block text-xs text-stone-500">
                          {receiver.coustumerId}
                        </span>
                      </span>

                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition ${
                          checked
                            ? "border-black bg-black text-white"
                            : "border-stone-300 bg-white"
                        }`}
                      >
                        {checked && <Check size={13} strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Fixed Bottom Actions */}
            <div className="mt-5 shrink-0 border-t border-stone-200 pt-4">
              <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="w-full border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-[#121212] transition hover:border-black sm:w-auto sm:min-w-[110px]"
                >
                  Back
                </button>

                <button
                  type="button"
                  onClick={startDiscussion}
                  disabled={starting || loading || !selected.length}
                  className="flex w-full flex-1 items-center justify-center gap-2 bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>
                    {starting ? "Opening discussion..." : "Start discussion"}
                  </span>
                  {!starting && <ArrowUpRight size={16} />}
                </button>
              </div>

              <p className="mt-3 text-center text-[10px] uppercase tracking-[2px] text-stone-400">
                © 2026 ShareWallet. All rights reserved.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}