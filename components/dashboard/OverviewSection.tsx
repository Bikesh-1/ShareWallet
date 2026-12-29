"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock3,
  CreditCard,
  Users,
  Wallet,
} from "lucide-react";
import PanelHeader from "./PanelHeader";
import StatCard from "./StatCard";
import EmptyState from "./EmptyState";
import Grainient from "../Grainient";

type Transaction = {
  id: string;
  amount: number | string;
  type: "CONTRIBUTION" | "PAYOUT" | "REFUND" | "LOAN_REPAYMENT";
  status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  createdAt: string;
  group?: { groupName?: string; groupCode?: string } | null;
  request?: { reason?: string; month?: string } | null;
};

type Group = {
  id: string;
  groupName: string;
  groupCode: string;
  description?: string | null;
  monthlyContribution?: number | string;
  totalAmount?: number | string;
  dueDate?: string | null;
  groupmember?: unknown[];
};

type Notification = { id: string; title: string; message: string; read: boolean; createdAt: string };

type Profile = {
  name?: string;
  mobileNumber?: string;
  user?: { coustumerId?: string; walletBalance?: number | string; email?: string };
};

type OverviewSectionProps = {
  profile?: Profile | null;
  groups: Group[];
  friends: unknown[];
  transactions: Transaction[];
  notifications: Notification[];
  loading: boolean;
  onNavigate: (page: string) => void;
};

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value || 0);

function StatusPill({ status }: { status: Transaction["status"] }) {
  const styles: Record<Transaction["status"], string> = {
    SUCCESS: "bg-zinc-900 text-white",
    PENDING: "bg-amber-50 text-amber-800",
    FAILED: "bg-red-50 text-red-700",
    REFUNDED: "bg-zinc-100 text-zinc-700",
  };
  const label = status === "SUCCESS" ? "Completed" : status === "PENDING" ? "Pending" : status === "FAILED" ? "Failed" : "Refunded";
  return <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}>{label}</span>;
}

function TransactionRow({ item }: { item: Transaction }) {
  const Icon = item.type === "CONTRIBUTION" ? ArrowUpRight : item.type === "PAYOUT" ? ArrowDownLeft : CreditCard;
  const title = item.type === "CONTRIBUTION"
    ? "Contribution"
    : item.type === "PAYOUT"
      ? "Payout received"
      : item.type === "LOAN_REPAYMENT"
        ? "Loan repayment"
        : "Refund";
  return (
    <div className="flex items-center gap-3 border-b border-stone-100 py-3 last:border-0">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-zinc-800"><Icon size={16} /></span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-zinc-900">{title}</p>
        <p className="mt-0.5 truncate text-xs text-zinc-500">{item.group?.groupName || item.request?.reason || "ShareWallet transaction"} · {new Date(item.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-sm font-semibold tabular-nums text-zinc-900">{money(Number(item.amount || 0))}</p>
        <div className="mt-1"><StatusPill status={item.status} /></div>
      </div>
    </div>
  );
}

export default function OverviewSection({
  profile,
  groups = [],
  friends = [],
  transactions = [],
  notifications = [],
  loading,
  onNavigate,
}: OverviewSectionProps) {
  const router = useRouter();

  // Queries can briefly return undefined before their first response.
  // Normalize incoming collections so the overview remains safe while loading.
  const safeGroups = Array.isArray(groups) ? groups : [];
  const safeFriends = Array.isArray(friends) ? friends : [];
  const safeTransactions = Array.isArray(transactions) ? transactions : [];
  const safeNotifications = Array.isArray(notifications) ? notifications : [];
  const totals = useMemo(() => {
    const successful = safeTransactions.filter((item) => item.status === "SUCCESS");
    const pending = safeTransactions.filter((item) => item.status === "PENDING");
    return {
      contributions: successful.filter((item) => item.type === "CONTRIBUTION").reduce((sum, item) => sum + Number(item.amount || 0), 0),
      payouts: successful.filter((item) => item.type === "PAYOUT").reduce((sum, item) => sum + Number(item.amount || 0), 0),
      pendingCount: pending.length,
      pendingAmount: pending.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    };
  }, [safeTransactions]);

  const customerId = profile?.user?.coustumerId || "—";
  const walletBalance = Number(profile?.user?.walletBalance || 0);
  const unreadCount = safeNotifications.filter((item) => !item.read).length;

  const copyCustomerId = async () => {
    if (customerId === "—") return;
    try {
      await navigator.clipboard.writeText(customerId);
      const { toast } = await import("sonner");
      toast.success("Customer ID copied");
    } catch {
      const { toast } = await import("sonner");
      toast.error("Could not copy customer ID");
    }
  };

  return (
    <div className="space-y-7">
      <PanelHeader
        eyebrow="YOUR FINANCIAL SPACE"
        title={`Welcome back${profile?.name ? `, ${profile.name.split(" ")[0]}` : ""}.`}
        description="A clear view of your shared savings, wallet and recent activity."
        action={
          <button
            onClick={() => router.push("/creategroup")}
            className="group relative isolate inline-flex min-h-10 items-center justify-center gap-2 overflow-hidden bg-[#121212] px-4 py-2.5 text-sm font-medium text-white transition-all duration-500 ease-out hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)] active:scale-[0.97]"
          >
            <span className="absolute inset-0 -z-10 translate-y-full bg-[#fafafa] transition-transform duration-500 ease-out group-hover:translate-y-0" />

            <span className="relative z-10 inline-flex items-center gap-2 transition-colors duration-500 group-hover:text-[#171717]">
              <Users size={16} />
              Create group
            </span>
          </button>
        }
      />

      <section className="relative isolate overflow-hidden rounded-xl bg-[#121212] text-white">
        <div className="absolute inset-0 -z-10 opacity-90">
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
            speed={0.35}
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
        </div>
        <div className="relative grid gap-6 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65"><Wallet size={14} /> Personal wallet balance</p>
            <p className="mt-3 font-anton text-4xl tracking-wide text-white sm:text-5xl">{money(walletBalance)}</p>
            <p className="mt-2 text-xs text-white/65">Available balance in your ShareWallet account</p>
          </div>
          <div className="border-t border-white/20 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60">Your customer ID</p>
            <p className="mt-2 font-anton text-lg font-semibold tracking-wide text-white">{customerId}</p>
            <button type="button" onClick={copyCustomerId} className="mt-2 text-xs font-semibold text-white underline underline-offset-4 hover:text-white/70">Copy ID</button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My groups" bgColor="bg-[#D8CCFF]" value={String(safeGroups.length)} detail="Savings groups you belong to" icon={Users} />
        <StatCard label="Connected friends" bgColor="bg-[#D8CCFF]" value={String(safeFriends.length)} detail="People in your ShareWallet network" icon={Users} />
        <StatCard label="Total contributions" bgColor="bg-[#D8CCFF]" value={money(totals.contributions)} detail="Successfully paid contributions" icon={ArrowUpRight} />
        <StatCard label="Pending payments" bgColor="bg-[#D8CCFF]" value={String(totals.pendingCount)} detail={`${money(totals.pendingAmount)} awaiting confirmation`} icon={Clock3} />
      </section>


      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">

        {/* Your Groups */}
        <div className="min-w-0 overflow-hidden border border-stone-200 bg-white p-5 sm:p-6">

          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                Shared plans
              </p>
              <h2 className="mt-1 text-xl font-anton font-semibold text-zinc-950">
                Your groups
              </h2>
            </div>

            <button
              onClick={() => onNavigate("group")}
              className="group inline-flex items-center gap-1 text-xs font-semibold text-zinc-600 transition-colors hover:text-black"
            >
              View all
              <ChevronRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>

          {loading ? (
            <div className="space-y-3 py-3">
              <div className="h-16 animate-pulse bg-zinc-100" />
              <div className="h-16 animate-pulse bg-zinc-100" />
            </div>
          ) : safeGroups.length ? (
            <div className="space-y-2">
              {safeGroups.slice(0, 4).map((group) => (
                <div
                  key={group.id}
                  className="group flex min-w-0 items-center gap-3 border border-transparent px-3 py-3 transition-all duration-300 hover:border-stone-200 hover:bg-[#FAFAFA]"
                >
                  <span className="flex h-11 w-11 shrink-0 rounded-full items-center justify-center bg-[#D8CCFF] text-zinc-900 transition-transform duration-300 group-hover:scale-105">
                    <Users size={19} strokeWidth={1.7} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-zinc-950">
                      {group.groupName}
                    </p>
                    <p className="mt-1 truncate text-xs text-zinc-500">
                      {group.groupmember?.length || 0} members
                      <span className="mx-1.5 text-zinc-300">·</span>
                      {money(Number(group.monthlyContribution || 0))}/month
                    </p>
                  </div>

                  <button
                    onClick={() => router.push(`/group/${group.groupCode}`)}
                    className="group relative isolate overflow-hidden border border-[#121212] bg-black px-4 py-2 text-xs font-medium text-white transition-all duration-500 ease-out hover:shadow-[0_6px_18px_rgba(0,0,0,0.12)] active:scale-[0.97]"
                  >
                    <span className="absolute inset-0 z-0 translate-y-full bg-[#D8CCFF] transition-transform duration-500 ease-out group-hover:translate-y-0" />

                    <span className="relative z-10 transition-colors duration-500 group-hover:text-[#171717]">
                      Open
                    </span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No groups yet"
              detail="Create a group for a shared goal or monthly savings plan."
            />
          )}
        </div>

        {/* Recent Activity */}
        <div className="min-w-0 overflow-hidden border border-stone-200 bg-white p-5 sm:p-6">

          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                Money movement
              </p>
              <h2 className="mt-1 text-xl font-anton font-semibold text-zinc-950">
                Recent activity
              </h2>
            </div>

            <button
              onClick={() => onNavigate("activity")}
              className="group inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-zinc-600 transition-colors hover:text-black"
            >
              All activity
              <ChevronRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>

          {loading ? (
            <div className="space-y-4 py-3">
              <div className="h-12 animate-pulse bg-zinc-100" />
              <div className="h-12 animate-pulse bg-zinc-100" />
            </div>
          ) : safeTransactions.length ? (
            <div className="divide-y divide-stone-100">
              {safeTransactions.slice(0, 5).map((item) => (
                <TransactionRow key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No activity yet"
              detail="Your successful and pending transactions will show up here."
            />
          )}
        </div>

      </section>


      {/* idhar tak */}

      <section className="grid gap-3 sm:grid-cols-3">
        <button onClick={() => onNavigate("payout")} className="flex items-center justify-between rounded-lg border border-stone-200 bg-white p-4 text-left transition hover:border-black hover:bg-stone-50">
          <span><span className="block text-xs text-zinc-500">Payouts received</span><strong className="mt-1 block text-lg text-zinc-950">{money(totals.payouts)}</strong></span>
          <ArrowDownLeft size={18} className="text-zinc-500" />
        </button>
        <button onClick={() => onNavigate("notification")} className="flex items-center justify-between border border-zinc-200 bg-white p-4 text-left transition hover:border-zinc-400">
          <span><span className="block text-xs text-zinc-500">Unread notifications</span><strong className="mt-1 block text-lg text-zinc-950">{unreadCount}</strong></span>
          <Bell size={18} className="text-zinc-500" />
        </button>
        <button onClick={() => onNavigate("contribution")} className="flex items-center justify-between border border-zinc-200 bg-white p-4 text-left transition hover:border-zinc-400">
          <span><span className="block text-xs text-zinc-500">Contributions completed</span><strong className="mt-1 block text-lg text-zinc-950">{money(totals.contributions)}</strong></span>
          <CheckCircle2 size={18} className="text-zinc-500" />
        </button>
      </section>
    </div>
  );
}
