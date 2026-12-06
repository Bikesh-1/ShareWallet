"use client";

import { FormEvent, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import LoginNavbar from "@/components/loginNavbar";
import { toast } from "sonner";
import { ArrowLeft, ArrowUpRight, Check, MessageCircle, Send } from "lucide-react";

type DraftMessage = {
  id: string;
  message: string;
  createdAt: string;
  userId: string;
  user?: { id: string; userdetails?: { name?: string | null } | null };
};

export default function GroupDraftDiscussionPage() {
  const { draftCode } = useParams<{ draftCode: string }>();
  const router = useRouter();
  const [messages, setMessages] = useState<DraftMessage[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [creatorId, setCreatorId] = useState("");
  const [isFinalized, setIsFinalized] = useState(false);
  const [sending, setSending] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [description, setDescription] = useState("");
  const [monthlyContribution, setMonthlyContribution] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [repaymentDueDate, setRepaymentDueDate] = useState("");
  const [repaymentTerms, setRepaymentTerms] = useState("");
  const [interestFree, setInterestFree] = useState(true);
  const [message, setMessage] = useState("");
  const queryClient = useQueryClient();

  const { data: discussion, isPending: loading, error: discussionError } = useQuery({
    queryKey: ["group-draft-messages", draftCode],
    queryFn: async () => {
      const res = await fetch(`/api/group/drafts/${draftCode}/messages`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to load discussion.");
      return data as { messages: DraftMessage[]; currentUserId: string; creatorId: string; isFinalized: boolean };
    },
    enabled: !!draftCode,
    staleTime: 1_000,
    refetchInterval: 4_000,
    refetchIntervalInBackground: false,
  });

  useEffect(() => {
    if (!discussion) return;
    setMessages(discussion.messages || []);
    setCurrentUserId(discussion.currentUserId || "");
    setCreatorId(discussion.creatorId || "");
    setIsFinalized(Boolean(discussion.isFinalized));
  }, [discussion]);

  useEffect(() => {
    if (discussionError) toast.error(discussionError instanceof Error ? discussionError.message : "Unable to load discussion.");
  }, [discussionError]);

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    if (!message.trim() || sending) return;
    try {
      setSending(true);
      const res = await fetch(`/api/group/drafts/${draftCode}/messages`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to send message.");
      queryClient.setQueryData(["group-draft-messages", draftCode], (current: { messages: DraftMessage[]; currentUserId: string; creatorId: string; isFinalized: boolean } | undefined) => current ? { ...current, messages: [...current.messages, data.message] } : current);
      setMessage("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to send message.");
    } finally {
      setSending(false);
    }
  }

  async function createGroup(event: FormEvent) {
    event.preventDefault();
    try {
      setFinalizing(true);
      const res = await fetch(`/api/group/drafts/${draftCode}/finalize`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupName, description, monthlyContribution: Number(monthlyContribution), dueDate, repaymentDueDate: repaymentDueDate || null, repaymentTerms, interestFree }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to create group.");
      toast.success(data.message || "Group created successfully.");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to create group.");
    } finally {
      setFinalizing(false);
    }
  }

  const isCreator = currentUserId && currentUserId === creatorId;

  return (
    <div className="min-h-screen bg-white text-stone-950">
      <LoginNavbar />
      <main className="mx-auto grid min-h-[calc(100vh-72px)] w-full max-w-[1440px] gap-6 px-4 py-5 sm:px-6 lg:h-[calc(100vh-72px)] lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 lg:px-10 lg:py-7">
        <section className="flex min-h-[68vh] min-w-0 flex-col overflow-hidden border-y border-stone-200 bg-white lg:min-h-0">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-white px-4 py-4 sm:px-6 sm:py-5">
            <div className="min-w-0"><p className="mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500"><MessageCircle size={13} /> Pre-group discussion</p><h1 className="truncate font-serif text-2xl font-medium tracking-tight text-stone-950 sm:text-3xl">Discuss your savings plan</h1><p className="mt-1 text-xs text-stone-500">Discussion ID <span className="font-mono text-stone-700">{draftCode}</span></p></div>
            <span className="inline-flex shrink-0 items-center gap-2 rounded-md border border-stone-200 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-700"><span className={`h-1.5 w-1.5 rounded-full ${isFinalized ? "bg-stone-400" : "bg-black"}`} />{isFinalized ? "Closed" : "Discussion open"}</span>
          </header>
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-white px-4 py-5 sm:px-7 sm:py-7">
            {loading ? <p className="py-12 text-center text-sm text-stone-500">Loading discussion…</p> :
              messages.length === 0 ? <div className="mx-auto max-w-md py-16 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-700"><MessageCircle size={22} /></div><h2 className="mt-4 font-semibold text-stone-950">Start the conversation</h2><p className="mt-2 text-sm leading-6 text-stone-500">Discuss the savings goal, monthly contribution, due dates and emergency repayment terms here.</p></div> :
              messages.map((item) => {
                const mine = item.userId === currentUserId;
                return <div key={item.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[88%] px-4 py-3 text-sm leading-6 sm:max-w-[70%] ${mine ? "rounded-t-2xl rounded-bl-2xl rounded-br-sm bg-black text-white" : "rounded-t-2xl rounded-br-2xl rounded-bl-sm border border-stone-200 bg-stone-50 text-stone-950"}`}>
                    <p className={`mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${mine ? "text-white/60" : "text-stone-500"}`}>{mine ? "You" : item.user?.userdetails?.name || "Group member"}</p>
                    <p className="whitespace-pre-wrap break-words">{item.message}</p>
                    <p className={`mt-2 text-right text-[10px] ${mine ? "text-white/50" : "text-stone-400"}`}>{new Date(item.createdAt).toLocaleString()}</p>
                  </div>
                </div>;
              })}
          </div>
          {!isFinalized && <form onSubmit={sendMessage} className="flex shrink-0 gap-2 border-t border-stone-200 bg-white p-3 sm:p-4">
            <input value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} placeholder="Write a message..." className="min-w-0 flex-1 rounded-md border border-stone-300 bg-white px-4 py-3 text-sm text-stone-950 outline-none placeholder:text-stone-400 focus:border-black focus:ring-1 focus:ring-black" />
            <button disabled={sending || !message.trim()} className="inline-flex shrink-0 items-center gap-2 rounded-md bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-40"><Send size={15} /> <span className="hidden sm:inline">{sending ? "Sending..." : "Send"}</span></button>
          </form>}
        </section>

        <aside className="h-fit border-y border-stone-200 bg-white px-1 py-6 lg:sticky lg:top-24">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500">Workspace guide</p><h2 className="font-serif text-2xl font-medium tracking-tight text-stone-950">Before the group is created</h2>
          <p className="mt-3 text-sm leading-6 text-stone-500">Use this chat to agree on the savings goal and emergency-fund rules. Only the creator can submit the final group details. Friends do not need to approve the form.</p>
          <div className="my-5 space-y-4 border-y border-stone-200 py-5 text-sm text-stone-700">
            <p className="flex items-start gap-2"><Check size={15} className="mt-0.5 shrink-0 text-stone-500" /> Agree on monthly contribution</p><p className="flex items-start gap-2"><Check size={15} className="mt-0.5 shrink-0 text-stone-500" /> Decide the monthly due date</p><p className="flex items-start gap-2"><Check size={15} className="mt-0.5 shrink-0 text-stone-500" /> Discuss repayment timeline and terms</p><p className="flex items-start gap-2"><Check size={15} className="mt-0.5 shrink-0 text-stone-500" /> Confirm whether emergency loans are interest-free</p>
          </div>
          {isFinalized ? <p className="rounded-md bg-stone-100 p-3 text-sm text-stone-600">This discussion has been finalized and is now closed.</p> :
            isCreator ? <button onClick={() => setShowDetails((value) => !value)} className="w-full rounded-md bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800">{showDetails ? "Hide group details" : "Finalize terms & create group"}</button> :
            <p className="rounded-md bg-stone-100 p-3 text-sm text-stone-700">Waiting for the discussion creator to finalize the group details.</p>}
          {showDetails && isCreator && <form onSubmit={createGroup} className="mt-5 space-y-3 border-t border-stone-200 pt-5">
            <h3 className="font-semibold text-black">Final group details</h3>
            <label className="block text-xs font-semibold text-stone-700">Group name<input required minLength={2} maxLength={60} value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="e.g. Goa Trip Fund" className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2.5 text-sm font-normal text-stone-950 outline-none focus:border-black focus:ring-1 focus:ring-black" /></label>
            <label className="block text-xs font-semibold text-stone-700">Description<textarea required maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is this group saving for?" rows={3} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm font-normal text-black outline-none focus:border-[#4F47EA]" /></label>
            <label className="block text-xs font-semibold text-stone-700">Monthly contribution (₹)<input type="number" min="0" step="1" required value={monthlyContribution} onChange={(e) => setMonthlyContribution(e.target.value)} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm font-normal text-black outline-none focus:border-[#4F47EA]" /></label>
            <label className="block text-xs font-semibold text-stone-700">Monthly due date<input type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm font-normal text-black outline-none focus:border-[#4F47EA]" /></label>
            <label className="block text-xs font-semibold text-stone-700">Repayment due date (optional)<input type="date" value={repaymentDueDate} onChange={(e) => setRepaymentDueDate(e.target.value)} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm font-normal text-black outline-none focus:border-[#4F47EA]" /></label>
            <label className="block text-xs font-semibold text-stone-700">Repayment terms<textarea value={repaymentTerms} onChange={(e) => setRepaymentTerms(e.target.value)} maxLength={1000} rows={3} placeholder="Explain how and when emergency funds should be repaid." className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm font-normal text-black outline-none focus:border-[#4F47EA]" /></label>
            <label className="flex items-center gap-2 text-sm text-stone-700"><input type="checkbox" checked={interestFree} onChange={(e) => setInterestFree(e.target.checked)} className="h-4 w-4 accent-black" /> Interest-free emergency loans</label>
            <p className="text-xs leading-5 text-stone-500">You are the final decision-maker for these settings. The group will be created only after you submit this form.</p>
            <button disabled={finalizing} className="w-full rounded-md bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-40">{finalizing ? "Creating group..." : "Create actual group"}</button>
          </form>}
        </aside>
      </main>
    </div>
  );
}
