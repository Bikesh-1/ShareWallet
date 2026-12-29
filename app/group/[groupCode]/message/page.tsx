"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

import { useMessage } from "@/hooks/useMessage";
import { useSocket } from "@/hooks/useSocket";
import { useGroupDetails } from "@/hooks/useGroupDetails";
import { useUserDetails } from "@/hooks/useUserDetails";
import { useGroupContribution } from "@/hooks/useGroupContribution";
import LoginNavbar from "@/components/loginNavbar";
import { ArrowLeft, MessageCircle, Send } from "lucide-react";

export default function MessagePage() {
  const { groupCode } = useParams<{ groupCode: string }>();
  const router = useRouter();
  const { data: session } = useSession();
  const { data: groups = [] } = useGroupDetails();
  const group = groups.find((g: any) => g.groupCode === groupCode);
  const { data: profile } = useUserDetails();
  const { data: messages = [] } = useMessage(groupCode);
  const { data: groupDetails } = useGroupContribution(groupCode);

  const { sendMessage, typing, onlineUsers, typingUser } = useSocket({
    groupCode,
    groupId: group?.id ?? "",
    userId: (session?.user as any)?.id ?? "",
    userName: profile?.name ?? "",
  });

  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!text.trim()) return;
    sendMessage(text);
    setText("");
  };

  const money = (value?: number) => Number(value || 0).toLocaleString("en-IN");

  const groupInfo = (
    <div className="mt-4 grid grid-cols-2 gap-3">
      <div className="col-span-2 rounded-xl border border-black/8 bg-[#fafafa] p-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/45">
          Group Name
        </p>
        <h2 className="mt-1 break-words font-anton text-xl uppercase tracking-wide text-[#171717]">
          {groupDetails?.groupName || "Loading..."}
        </h2>
      </div>

      <div className="min-w-0 rounded-xl border border-[#171717] bg-[#171717] p-3.5 text-[#fafafa]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D8CCFF]">
          Total Pool
        </p>
        <h2 className="mt-1 font-anton text-xl tracking-wide text-white">
          ₹{money(groupDetails?.totalAmount)}
        </h2>
      </div>

      <div className="min-w-0 rounded-xl border border-black/8 bg-[#fafafa] p-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/45">
          Monthly
        </p>
        <h2 className="mt-1 font-anton text-xl tracking-wide text-[#171717]">
          ₹{money(groupDetails?.monthlyContribution)}
        </h2>
      </div>

      <div className="col-span-2 rounded-xl border border-black/8 bg-[#fafafa] p-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/45">
          Group Code
        </p>
        <h2 className="mt-1 break-all font-mono text-sm font-semibold text-[#171717]">
          {groupDetails?.groupCode || groupCode}
        </h2>
      </div>

      <div className="col-span-2 rounded-xl border border-black/8 bg-[#fafafa] p-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/45">
          Description
        </p>
        <p className="mt-1 break-words text-xs leading-5 text-[#171717]/65">
          {groupDetails?.description || "No description added yet."}
        </p>
      </div>

      <div className="col-span-2 rounded-xl border border-black/8 bg-[#fafafa] p-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/45">
          Due Date
        </p>
        <p className="mt-1 text-sm font-semibold text-[#171717]">
          {groupDetails?.dueDate
            ? new Date(groupDetails.dueDate).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "Not set"}
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#fafafa] text-[#171717]">
      <LoginNavbar />

      <main className="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col gap-4 overflow-hidden px-4 py-4 sm:px-6 lg:flex-row lg:gap-6 lg:px-8 lg:py-5">
        {/* Compact, expandable group details on mobile */}
        <details className="w-full shrink-0 rounded-2xl border border-black/10 bg-white px-4 py-3 lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
            <span className="text-sm font-semibold tracking-tight text-[#171717]">
              Group details · {groupDetails?.groupName ?? "Loading..."}
            </span>
            <span className="shrink-0 rounded-full bg-[#D8CCFF]/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#171717]">
              View
            </span>
          </summary>
          {groupInfo}
        </details>

        {/* Full group information panel on desktop */}
        <aside className="hidden min-h-0 w-full max-w-[330px] shrink-0 flex-col overflow-y-auto rounded-2xl border border-black/10 bg-white p-5 lg:flex">
          <div className="border-b border-black/10 pb-4">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]/45">
              Workspace
            </p>
            <h1 className="font-anton text-3xl uppercase tracking-wide text-[#171717]">
              Group Details
            </h1>
            <p className="mt-1.5 text-xs leading-5 text-[#171717]/55">
              A quick overview of this savings circle.
            </p>
          </div>
          {groupInfo}
        </aside>

        {/* Chat Panel */}
        <section className="flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-2xl border border-black/10 bg-white">
          {/* Header */}
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-black/10 bg-[#fafafa] px-4 py-3.5 sm:px-6 sm:py-4">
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
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]/45">
                  <MessageCircle size={12} />
                  Group conversation
                </div>
                <h1 className="truncate font-anton text-xl uppercase leading-tight tracking-wide text-[#171717] sm:text-2xl">
                  {groupDetails?.groupName || "Group chat"}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-full bg-[#171717] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fafafa]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#D8CCFF]" />
              <span className="whitespace-nowrap">{onlineUsers} online</span>
            </div>
          </header>

          {/* Messages List (Internal Scroll) */}
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D8CCFF] text-[#171717]">
                  <MessageCircle size={22} />
                </div>
                <h2 className="mt-4 font-anton text-xl uppercase tracking-wide text-[#171717]">
                  No messages yet
                </h2>
                <p className="mt-1.5 max-w-sm text-sm text-[#171717]/55">
                  Say hello to your group members and start coordinating your
                  savings goals.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMe =
                  msg.user.id === (session?.user as { id?: string })?.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] min-w-0 px-4 py-3 text-sm leading-relaxed sm:max-w-[70%] ${
                        isMe
                          ? "rounded-t-2xl rounded-bl-2xl rounded-br-sm bg-[#171717] text-[#fafafa]"
                          : "rounded-t-2xl rounded-br-2xl rounded-bl-sm border border-black/10 bg-[#fafafa] text-[#171717]"
                      }`}
                    >
                      <p
                        className={`mb-1 break-words text-[10px] font-semibold uppercase tracking-[0.12em] ${
                          isMe ? "text-[#D8CCFF]" : "text-[#171717]/50"
                        }`}
                      >
                        {isMe
                          ? "You"
                          : msg.user.userdetails?.name || "Group member"}
                      </p>
                      <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                        {msg.message}
                      </p>
                      <p
                        className={`mt-1.5 text-right text-[10px] ${
                          isMe ? "text-white/45" : "text-[#171717]/40"
                        }`}
                      >
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}

            {typingUser && (
              <p className="inline-flex items-center gap-2 rounded-full bg-[#D8CCFF]/40 px-3 py-1 text-xs font-medium text-[#171717]/75">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#171717]" />
                {typingUser} is typing…
              </p>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Footer */}
          <footer className="shrink-0 border-t border-black/10 bg-[#fafafa] p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <input
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  typing();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Type your message..."
                aria-label="Type your message"
                className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-[#171717] outline-none transition placeholder:text-[#171717]/40 focus:border-[#171717]"
              />
              <button
                onClick={handleSend}
                disabled={!text.trim()}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#171717] px-4 py-3 text-sm font-medium text-[#fafafa] transition hover:bg-[#171717]/85 disabled:cursor-not-allowed disabled:opacity-40 sm:px-5"
              >
                <Send size={15} />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}