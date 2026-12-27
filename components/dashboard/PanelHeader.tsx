"use client";

import type { ReactNode } from "react";

type PanelHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
};

export default function PanelHeader({
  eyebrow = "SHAREWALLET WORKSPACE",
  title,
  description,
  action,
}: PanelHeaderProps) {
  return (
    <header className="mb-7 flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">{eyebrow}</p>
        <h1 className="text-3xl font-semibold font-anton tracking-tight text-zinc-950 sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">{description}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}
