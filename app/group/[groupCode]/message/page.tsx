"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";

import { useMessage } from "@/hooks/useMessage";
import { useSocket } from "@/hooks/useSocket";
import { useGroupDetails } from "@/hooks/useGroupDetails";
import { useUserDetails } from "@/hooks/useUserDetails";
import { useGroupContribution } from "@/hooks/useGroupContribution";
import LoginNavbar from "@/components/loginNavbar";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Send, Users, Wifi } from "lucide-react";

export default function MessagePage() {
    const { groupCode } = useParams<{ groupCode: string }>();
    const { data: session } = useSession();
    const { data: groups = [] } = useGroupDetails();
    const group = groups.find((g: any) => g.groupCode === groupCode);
    const { data: profile } = useUserDetails();
    const { data: messages = [] } = useMessage(groupCode);
    const { data: groupDetails } = useGroupContribution(groupCode);

    const {
        sendMessage,
        typing,
        onlineUsers,
        typingUser,
    } = useSocket({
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

    const groupInfo = (
        <>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-3">
                <div className="min-w-0 border-b border-stone-200 py-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">Group Name</p>
                    <h2 className="mt-1 break-words text-sm font-semibold text-stone-950">{groupDetails?.groupName}</h2>
                </div>
                <div className="rounded border border-zinc-800 min-w-0 p-2">
                    <p className="text-xs text-gray-400 uppercase">Group Code</p>
                    <h2 className="mt-1 break-all text-sm font-semibold text-stone-950">{groupDetails?.groupCode}</h2>
                </div>
                <div className="col-span-2 border-b border-stone-200 py-3">
                    <p className="text-xs text-gray-400 uppercase">Description</p>
                    <p className="mt-1 break-words text-sm leading-6 text-stone-600">{groupDetails?.description}</p>
                </div>
                <div className="min-w-0 border-b border-stone-200 py-3">
                    <p className="text-xs text-gray-400 uppercase">Total Amount</p>
                    <h2 className="mt-1 text-lg font-semibold tracking-tight text-stone-950">₹ {groupDetails?.totalAmount}</h2>
                </div>
                <div className="rounded border border-zinc-800 p-2 min-w-0">
                    <p className="text-xs text-gray-400 uppercase">Monthly Amount</p>
                    <h2 className="mt-1 text-sm font-bold">₹ {groupDetails?.monthlyContribution}</h2>
                </div>
                <div className="col-span-2 border-b border-stone-200 py-3">
                    <p className="text-xs text-gray-400 uppercase">Due Date</p>
                    <p className="mt-1 text-sm">{groupDetails?.dueDate}</p>
                </div>
            </div>
        </>
    );

    return (
        <div className="min-h-screen bg-white text-stone-950">
            <LoginNavbar />

            <main className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-[1600px] flex-col gap-5 bg-white px-4 py-5 sm:px-6 lg:flex-row lg:gap-8 lg:px-10 lg:py-8">
                {/* Compact, expandable group details on mobile */}
                <details className="w-full border-y border-stone-200 bg-white px-1 py-4 lg:hidden">
                    <summary className="cursor-pointer list-none flex items-center justify-between gap-3">
                        <span className="font-semibold tracking-tight text-stone-950">Group details · {groupDetails?.groupName ?? "Loading..."}</span>
                        <span className="text-xs text-gray-400 shrink-0">View details</span>
                    </summary>
                    {groupInfo}
                </details>

                {/* Full group information panel on desktop */}
                <aside className="hidden h-fit w-full max-w-[320px] shrink-0 flex-col border-y border-stone-200 bg-white px-1 py-6 lg:flex">
                    <div className="border-b border-zinc-800 pb-3">
                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-500">Workspace</p><h1 className="font-serif text-3xl font-medium tracking-tight text-stone-950">Group details</h1>
                        <p className="mt-2 text-sm leading-6 text-stone-500">A quick overview of this savings circle.</p>
                    </div>
                    {groupInfo}
                </aside>

                {/* Chat panel */}
                <section className="flex min-h-[min(720px,calc(100dvh-150px))] w-full flex-1 flex-col overflow-hidden border border-stone-200 bg-white lg:min-h-[78vh]">
                    <header className="flex items-center justify-between gap-3 border-b border-stone-200 bg-white px-4 py-4 sm:px-6 sm:py-5">
                        <div className="min-w-0">
                            <div className="mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500"><MessageCircle size={13} /> Group conversation</div><h1 className="truncate font-serif text-2xl font-medium tracking-tight text-stone-950 sm:text-3xl">{groupDetails?.groupName || "Group chat"}</h1>
                            <p className="mt-1 text-xs text-stone-500">Code <span className="font-mono text-stone-700">{groupCode}</span></p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <div className="h-2 w-2 animate-pulse rounded-full bg-stone-950" />
                            <span className="whitespace-nowrap text-xs font-medium text-stone-600">{onlineUsers} online</span>
                        </div>
                    </header>

                    <div className="flex-1 min-h-0 space-y-5 overflow-y-auto bg-white px-4 py-5 sm:px-7 sm:py-7">
                        {messages.map((msg) => {
                            const isMe = msg.user.id === (session?.user as { id?: string })?.id;
                            return (
                                <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                                    <div className="max-w-[88%] sm:max-w-[70%] min-w-0">
                                        {!isMe && (
                                            <p className="mb-1 break-words text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-500">
                                                {msg.user.userdetails?.name}
                                            </p>
                                        )}
                                        <p className={`break-words [overflow-wrap:anywhere] px-4 py-3 text-sm leading-6 ${isMe ? "border border-stone-200 bg-stone-100 text-stone-950 rounded-t-2xl rounded-bl-2xl rounded-br-sm" : "bg-stone-950 text-white rounded-t-2xl rounded-br-2xl rounded-bl-sm"}`}>
                                            {msg.message}
                                        </p>
                                        <p className={`mt-2 text-[10px] text-stone-400 ${isMe ? "text-right" : "text-left"}`}>
                                            {new Date(msg.createdAt).toLocaleTimeString([], {
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                        {typingUser && (
                            <p className="text-xs italic text-stone-500">{typingUser} is typing…</p>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    <footer className="border-t border-stone-200 bg-white p-3 sm:p-5">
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
                                className="min-w-0 flex-1 rounded-md border border-stone-300 bg-white px-4 py-3 text-sm text-stone-950 outline-none placeholder:text-stone-400 focus:border-stone-950 focus:ring-1 focus:ring-stone-950 sm:text-base"
                            />
                            <button
                                onClick={handleSend}
                                disabled={!text.trim()}
                                className="inline-flex shrink-0 items-center gap-2 rounded-md bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-40 sm:px-5"
                            >
                                Send
                            </button>
                        </div>
                    </footer>
                </section>
            </main>
        </div>
    );
}
