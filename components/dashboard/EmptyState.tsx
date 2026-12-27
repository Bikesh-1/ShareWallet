"use client";

import { Wallet } from "lucide-react";

export default function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="border-y border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-700">
        <Wallet size={19} />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-zinc-900">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500">{detail}</p>
    </div>
  );
}
