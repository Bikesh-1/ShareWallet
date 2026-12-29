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
    if (discussionError) {
      toast.error(discussionError instanceof Error ? discussionError.message : "Unable to load discussion.");
    }
  }, [discussionError]);

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    if (!message.trim() || sending) return;
    try {
      setSending(true);
      const res = await fetch(`/api/group/drafts/${draftCode}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to send message.");
      queryClient.setQueryData(
        ["group-draft-messages", draftCode],
        (current: { messages: DraftMessage[]; currentUserId: string; creatorId: string; isFinalized: boolean } | undefined) =>
          current ? { ...current, messages: [...current.messages, data.message] } : current
      );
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
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groupName,
          description,
          monthlyContribution: Number(monthlyContribution),
          dueDate,
          repaymentDueDate: repaymentDueDate || null,
          repaymentTerms,
          interestFree,
        }),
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
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#fafafa] text-[#171717]">
      <LoginNavbar />

      <main className="mx-auto grid min-h-0 flex-1 w-full max-w-[1440px] gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-6 lg:px-8 lg:py-5">
        {/* Left: Chat Section */}
        <section className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-black/10 bg-white">
          {/* Header */}
          <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-[#fafafa] px-5 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-black/10 bg-white text-[#171717] transition hover:bg-[#171717] hover:text-white"
                aria-label="Go back"
              >
                <ArrowLeft size={16} />
              </button>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]/50">
                  Pre-group discussion
                </p>
                <h1 className="truncate font-anton text-xl uppercase leading-tight tracking-wide text-[#171717] sm:text-2xl">
                  {draftCode}
                </h1>
              </div>
            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                isFinalized
                  ? "bg-black/5 text-[#171717]/60"
                  : "bg-[#171717] text-[#fafafa]"
              }`}
            >
              {!isFinalized && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#D8CCFF]" />
              )}
              {isFinalized ? "Closed" : "Open"}
            </span>
          </header>

          {/* Messages List (Internal Scroll) */}
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            {loading ? (
              <div className="flex h-full items-center justify-center">
                <p className="text-sm text-[#171717]/50">Loading discussion…</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D8CCFF] text-[#171717]">
                  <MessageCircle size={22} />
                </div>
                <h2 className="mt-4 font-anton text-xl uppercase tracking-wide text-[#171717]">
                  Start the conversation
                </h2>
                <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[#171717]/60">
                  Discuss the savings goal, monthly contribution, due dates, and emergency repayment terms here.
                </p>
              </div>
            ) : (
              messages.map((item) => {
                const mine = item.userId === currentUserId;
                return (
                  <div
                    key={item.id}
                    className={`flex ${mine ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] px-4 py-3 text-sm leading-relaxed sm:max-w-[70%] ${
                        mine
                          ? "rounded-t-2xl rounded-bl-2xl rounded-br-sm bg-[#171717] text-[#fafafa]"
                          : "rounded-t-2xl rounded-br-2xl rounded-bl-sm border border-black/10 bg-[#fafafa] text-[#171717]"
                      }`}
                    >
                      <p
                        className={`mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                          mine ? "text-[#D8CCFF]" : "text-[#171717]/50"
                        }`}
                      >
                        {mine ? "You" : item.user?.userdetails?.name || "Group member"}
                      </p>
                      <p className="whitespace-pre-wrap break-words">{item.message}</p>
                      <p
                        className={`mt-1.5 text-right text-[10px] ${
                          mine ? "text-white/45" : "text-[#171717]/40"
                        }`}
                      >
                        {new Date(item.createdAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Message Input */}
          {!isFinalized && (
            <form
              onSubmit={sendMessage}
              className="flex shrink-0 items-center gap-2 border-t border-black/10 bg-[#fafafa] p-3 sm:p-4"
            >
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={2000}
                placeholder="Write a message..."
                className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#171717] outline-none transition placeholder:text-[#171717]/40 focus:border-[#171717]"
              />
              <button
                disabled={sending || !message.trim()}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#171717] px-4 py-3 text-sm font-medium text-[#fafafa] transition hover:bg-[#171717]/85 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send size={15} />
                <span className="hidden sm:inline">{sending ? "Sending..." : "Send"}</span>
              </button>
            </form>
          )}
        </section>

        {/* Right: Workspace Guide & Finalize Form */}
        <aside className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-black/10 bg-white">
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]/50">
              Workspace guide
            </span>
            <h2 className="mt-1.5 font-anton text-2xl uppercase tracking-wide text-[#171717]">
              Before You Launch
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#171717]/60">
              Use this chat to agree on the savings goal and rules. Only the creator can submit the final group details.
            </p>

            <div className="my-4 space-y-2.5 border-y border-black/8 py-4 text-xs font-medium text-[#171717]/80">
              <p className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#D8CCFF] text-[#171717]">
                  <Check size={11} strokeWidth={3} />
                </span>
                Agree on monthly contribution
              </p>
              <p className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#D8CCFF] text-[#171717]">
                  <Check size={11} strokeWidth={3} />
                </span>
                Decide the monthly due date
              </p>
              <p className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#D8CCFF] text-[#171717]">
                  <Check size={11} strokeWidth={3} />
                </span>
                Discuss repayment timeline and terms
              </p>
              <p className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#D8CCFF] text-[#171717]">
                  <Check size={11} strokeWidth={3} />
                </span>
                Confirm interest-free emergency loans
              </p>
            </div>

            {isFinalized ? (
              <p className="rounded-xl bg-black/5 p-3.5 text-xs font-medium text-[#171717]/70">
                This discussion has been finalized and is now closed.
              </p>
            ) : isCreator ? (
              <button
                onClick={() => setShowDetails((value) => !value)}
                className="group/btn relative isolate inline-flex w-full items-center justify-between overflow-hidden rounded-xl bg-[#171717] px-4 py-3 text-sm font-medium text-[#fafafa] transition-all duration-500 ease-out hover:text-[#171717]"
              >
                <span className="absolute inset-0 -z-10 translate-y-full bg-[#D8CCFF] transition-transform duration-500 ease-out group-hover/btn:translate-y-0" />
                <span className="relative z-10">
                  {showDetails ? "Hide group details" : "Finalize terms & create"}
                </span>
                <ArrowUpRight size={16} className="relative z-10" />
              </button>
            ) : (
              <p className="rounded-xl bg-black/5 p-3.5 text-xs font-medium text-[#171717]/70">
                Waiting for the discussion creator to finalize the group details.
              </p>
            )}

            {showDetails && isCreator && (
              <form onSubmit={createGroup} className="mt-5 space-y-3 border-t border-black/10 pt-5">
                <h3 className="font-anton text-lg uppercase tracking-wide text-[#171717]">
                  Final Group Details
                </h3>

                <label className="block text-[11px] font-semibold text-[#171717]/70">
                  Group name
                  <input
                    required
                    minLength={2}
                    maxLength={60}
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="e.g. Goa Trip Fund"
                    className="mt-1 w-full rounded-xl border border-black/10 bg-[#fafafa] px-3 py-2.5 text-sm font-normal text-[#171717] outline-none focus:border-[#171717] focus:bg-white"
                  />
                </label>

                <label className="block text-[11px] font-semibold text-[#171717]/70">
                  Description
                  <textarea
                    required
                    maxLength={500}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What is this group saving for?"
                    rows={2}
                    className="mt-1 w-full rounded-xl border border-black/10 bg-[#fafafa] px-3 py-2.5 text-sm font-normal text-[#171717] outline-none focus:border-[#171717] focus:bg-white"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block text-[11px] font-semibold text-[#171717]/70">
                    Monthly (₹)
                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={monthlyContribution}
                      onChange={(e) => setMonthlyContribution(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 bg-[#fafafa] px-3 py-2.5 text-sm font-normal text-[#171717] outline-none focus:border-[#171717] focus:bg-white"
                    />
                  </label>

                  <label className="block text-[11px] font-semibold text-[#171717]/70">
                    Due date
                    <input
                      type="date"
                      required
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 bg-[#fafafa] px-3 py-2.5 text-sm font-normal text-[#171717] outline-none focus:border-[#171717] focus:bg-white"
                    />
                  </label>
                </div>

                <label className="block text-[11px] font-semibold text-[#171717]/70">
                  Repayment due date (optional)
                  <input
                    type="date"
                    value={repaymentDueDate}
                    onChange={(e) => setRepaymentDueDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/10 bg-[#fafafa] px-3 py-2.5 text-sm font-normal text-[#171717] outline-none focus:border-[#171717] focus:bg-white"
                  />
                </label>

                <label className="block text-[11px] font-semibold text-[#171717]/70">
                  Repayment terms
                  <textarea
                    value={repaymentTerms}
                    onChange={(e) => setRepaymentTerms(e.target.value)}
                    maxLength={1000}
                    rows={2}
                    placeholder="Explain how and when emergency funds should be repaid."
                    className="mt-1 w-full rounded-xl border border-black/10 bg-[#fafafa] px-3 py-2.5 text-sm font-normal text-[#171717] outline-none focus:border-[#171717] focus:bg-white"
                  />
                </label>

                <label className="flex items-center gap-2 pt-1 text-xs font-medium text-[#171717]/80">
                  <input
                    type="checkbox"
                    checked={interestFree}
                    onChange={(e) => setInterestFree(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#171717]"
                  />
                  Interest-free emergency loans
                </label>

                <button
                  disabled={finalizing}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#171717] px-4 py-3 text-sm font-medium text-[#fafafa] transition hover:bg-[#171717]/85 disabled:opacity-40"
                >
                  <span>{finalizing ? "Creating group..." : "Create actual group"}</span>
                  {!finalizing && <ArrowUpRight size={16} />}
                </button>
              </form>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}