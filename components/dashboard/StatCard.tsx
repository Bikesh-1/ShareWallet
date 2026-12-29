"use client";

import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  bgColor?: string;
};

export default function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  bgColor = "bg-[#C7F36B]",
}: StatCardProps) {
  return (
    <article
      className={`min-w-0 border border-stone-200 ${bgColor} px-4 py-5 transition-colors hover:border-stone-400 sm:px-5`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
          {label}
        </p>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-zinc-900">
          <Icon size={18} strokeWidth={1.8} />
        </span>
      </div>

      <p className="mt-4 truncate font-anton text-2xl tracking-wide text-zinc-950 sm:text-3xl">
        {value}
      </p>

      <p className="mt-1 text-xs leading-5 text-zinc-500">{detail}</p>
    </article>
  );
}