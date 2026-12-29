"use client";

import LoginNavbar from "../../components/loginNavbar";
import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  House,
  Users,
  Wallet,
  Activity,
  UserRound,
  Settings,
  Bell,
  Search,
  Plus,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  Clock3,
  XCircle,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldCheck,
  LogOut,
  UserPlus,
  CreditCard,
  Compass,
} from "lucide-react";
import { useGroupDetails } from "@/hooks/useGroupDetails";
import { useFriendList } from "@/hooks/useFriendList";
import { useUserDetails } from "@/hooks/useUserDetails";
import { createFriend } from "@/services/friend.service";
import { useRouter } from "next/navigation";
import OverviewSection from "@/components/dashboard/OverviewSection";
import GroupsSection from "@/components/dashboard/GroupsSection";
import FriendsSection from "@/components/dashboard/FriendsSection";
import ContributionSection from "@/components/dashboard/ContributionSection";
import ActivitySection from "@/components/dashboard/ActivitySection";
import NotificationsSection from "@/components/dashboard/NotificationsSection";
import ProfileSection from "@/components/dashboard/ProfileSection";
import SettingsSection from "@/components/dashboard/SettingsSection";
import DashboardTour from "@/components/DashboardTour";

const menuItems = [
  { id: "home", label: "Overview", icon: House },
  { id: "group", label: "Groups", icon: Users },
  { id: "contribution", label: "Contributions", icon: Wallet },
  { id: "payout", label: "Payouts", icon: CreditCard },
  { id: "friend", label: "Friends", icon: Users },
  { id: "activity", label: "Activity", icon: Activity },
  { id: "notification", label: "Notifications", icon: Bell },
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "setting", label: "Settings", icon: Settings },
];

type Transaction = {
  id: string;
  amount: number | string;
  type: "CONTRIBUTION" | "PAYOUT" | "REFUND" | "LOAN_REPAYMENT";
  status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  createdAt: string;
  group?: {
    id: string;
    groupName?: string;
    groupCode?: string;
  } | null;
  request?: {
    reason?: string;
    month?: string;
  } | null;
};

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
  group?: {
    id: string;
    groupName: string;
    groupCode: string;
  } | null;
  request?: {
    id: string;
    reason: string;
    amount: string;
    status: string;
  } | null;
};

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

function PanelHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-black/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#171717]/45">
          ShareWallet
        </p>
        <h1 className="font-anton text-4xl uppercase leading-none tracking-wide text-[#171717] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#171717]/60">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: any;
}) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5 transition-all duration-200 hover:border-[#D8CCFF] hover:shadow-[0_8px_24px_rgba(23,23,23,0.05)]">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#171717]/50">
          {label}
        </p>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D8CCFF]/60 text-[#171717]">
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-4 font-anton text-3xl tracking-wide text-[#171717]">
        {value}
      </p>
      <p className="mt-1 text-xs text-[#171717]/50">{detail}</p>
    </div>
  );
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-black/15 bg-white px-6 py-16 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D8CCFF] text-[#171717]">
        <Wallet size={21} />
      </div>
      <h3 className="font-anton text-xl uppercase tracking-wide text-[#171717]">
        {title}
      </h3>
      <p className="mt-1.5 text-sm text-[#171717]/55">{detail}</p>
    </div>
  );
}

export default function Dashboard() {
  const [page, setPage] = useState("home");
  const [friendCode, setFriendCode] = useState("");
  const [friendSearch, setFriendSearch] = useState("");
  const [groupSearch, setGroupSearch] = useState("");
  const [transactionFilter, setTransactionFilter] = useState("ALL");
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    data: transactions = [],
    isPending: transactionsLoading,
    error: transactionsQueryError,
  } = useQuery<Transaction[]>({
    queryKey: ["transactions"],
    queryFn: async () => {
      const response = await fetch("/api/transactions", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data?.error || "Could not load transactions");
      return data.transactions || [];
    },
    staleTime: 5_000,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });
  const transactionsError = transactionsQueryError?.message || "";

  const {
    data: notifications = [],
    isPending: notificationsLoading,
    error: notificationsQueryError,
  } = useQuery<NotificationItem[]>({
    queryKey: ["notifications"],
    queryFn: async () => {
      const response = await fetch("/api/notifications", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Could not load notifications");
      return data.notifications || [];
    },
    staleTime: 5_000,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });
  const notificationsError = notificationsQueryError?.message || "";

  const {
    data: groups = [],
    isPending: groupsLoading,
    isError: groupsError,
    error: groupError,
  } = useGroupDetails();
  const {
    data: friends = [],
    isPending: friendsLoading,
    isError: friendsError,
    error: friendError,
  } = useFriendList();
  const {
    data: profile,
    isPending: profileLoading,
    isError: profileError,
    error: profileErrorObj,
  } = useUserDetails();

  useEffect(() => {
    const handleTourNavigation = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail) setPage(customEvent.detail);
    };
    window.addEventListener("sharewallet:tour-navigate", handleTourNavigation);
    return () =>
      window.removeEventListener(
        "sharewallet:tour-navigate",
        handleTourNavigation
      );
  }, []);

  useEffect(() => {
    const openNotifications = () => setPage("notification");
    window.addEventListener("sharewallet:notifications", openNotifications);
    return () =>
      window.removeEventListener(
        "sharewallet:notifications",
        openNotifications
      );
  }, []);

  async function markNotificationRead(id?: string) {
    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { id } : { markAllRead: true }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Could not update notification");
      queryClient.setQueryData<NotificationItem[]>(
        ["notifications"],
        (current = []) =>
          current.map((item) =>
            !id || item.id === id ? { ...item, read: true } : item
          )
      );
      window.dispatchEvent(new Event("sharewallet:notifications-updated"));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update notification"
      );
    }
  }

  const addFriendMutation = useMutation({
    mutationFn: createFriend,
    onSuccess: (data) => {
      toast.success(data.message || "Friend request sent");
      setFriendCode("");
      queryClient.invalidateQueries({ queryKey: ["friend"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const paidTransactions = transactions.filter(
    (item) => item.status === "SUCCESS"
  );
  const totalContributed = paidTransactions
    .filter((item) => item.type === "CONTRIBUTION")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const totalPayouts = paidTransactions
    .filter((item) => item.type === "PAYOUT")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const pendingTransactions = transactions.filter(
    (item) => item.status === "PENDING"
  );
  const filteredGroups = groups.filter(
    (group: any) =>
      (group.groupName || "")
        .toLowerCase()
        .includes(groupSearch.toLowerCase()) ||
      (group.groupCode || "").toLowerCase().includes(groupSearch.toLowerCase())
  );
  const filteredFriends = friends.filter(
    (friend: any) =>
      (friend.receiver?.userdetails?.name || "")
        .toLowerCase()
        .includes(friendSearch.toLowerCase()) ||
      (friend.receiver?.coustumerId || "")
        .toLowerCase()
        .includes(friendSearch.toLowerCase())
  );
  const filteredTransactions = transactions.filter(
    (item) =>
      transactionFilter === "ALL" ||
      item.type === transactionFilter ||
      item.status === transactionFilter
  );

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["transactions"] });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
    queryClient.invalidateQueries({ queryKey: ["group"] });
    queryClient.invalidateQueries({ queryKey: ["friend"] });
    queryClient.invalidateQueries({ queryKey: ["profile"] });
  };

  const transactionStatus = (status: string) => {
    const style =
      status === "SUCCESS"
        ? "bg-[#171717] text-[#fafafa]"
        : status === "FAILED"
        ? "bg-red-500/10 text-red-600"
        : status === "REFUNDED"
        ? "bg-[#D8CCFF]/60 text-[#171717]"
        : "bg-black/5 text-[#171717]/70";

    const Icon =
      status === "SUCCESS"
        ? CheckCircle2
        : status === "FAILED"
        ? XCircle
        : Clock3;

    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${style}`}
      >
        <Icon size={12} />
        {status}
      </span>
    );
  };

  const transactionRows = (items: Transaction[]) =>
    items.length ? (
      <div className="overflow-hidden rounded-2xl border border-black/10 bg-white">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-3 border-b border-black/8 p-4 transition-colors last:border-0 hover:bg-[#fafafa] sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D8CCFF]/50 text-[#171717]">
                {item.type === "CONTRIBUTION" ? (
                  <ArrowUpRight size={18} />
                ) : item.type === "PAYOUT" ? (
                  <ArrowDownLeft size={18} />
                ) : (
                  <RefreshCw size={18} />
                )}
              </span>
              <div>
                <p className="text-sm font-semibold text-[#171717]">
                  {item.type === "PAYOUT" && item.request
                    ? "Money request received"
                    : item.type === "LOAN_REPAYMENT"
                    ? "Loan repayment sent"
                    : item.type.charAt(0) + item.type.slice(1).toLowerCase()}
                </p>
                <p className="mt-0.5 text-xs text-[#171717]/50">
                  {item.group?.groupName ||
                    item.request?.reason ||
                    "ShareWallet transaction"}{" "}
                  · {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <span className="font-anton text-lg tracking-wide text-[#171717]">
                {money(Number(item.amount || 0))}
              </span>
              {transactionStatus(item.status)}
            </div>
          </div>
        ))}
      </div>
    ) : (
      <EmptyState
        title="No transactions yet"
        detail="Your contribution and payment records will appear here."
      />
    );

  const renderSectionContent = () => {
    if (page === "home")
      return (
        <OverviewSection
          profile={profile}
          groups={groups as any[]}
          friends={friends as any[]}
          transactions={transactions}
          notifications={notifications}
          loading={
            groupsLoading ||
            friendsLoading ||
            transactionsLoading ||
            profileLoading
          }
          onNavigate={setPage}
        />
      );

    if (page === "group")
      return (
        <div>
          <PanelHeader
            title="Your Groups"
            description="Manage your savings groups, review contributions and open group workspaces."
            action={
              <button
                onClick={() => router.push("/creategroup")}
                className="group/btn relative isolate inline-flex items-center gap-2 overflow-hidden rounded-xl bg-[#171717] px-5 py-3 text-sm font-medium text-[#fafafa] transition-all duration-500 ease-out hover:text-[#171717]"
              >
                <span className="absolute inset-0 -z-10 translate-y-full bg-[#D8CCFF] transition-transform duration-500 ease-out group-hover/btn:translate-y-0" />
                <Plus size={16} className="relative z-10" />
                <span className="relative z-10">Create Group</span>
              </button>
            }
          />
          <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-black/10 bg-white px-4 focus-within:border-[#171717]">
            <Search size={16} className="text-[#171717]/40" />
            <input
              value={groupSearch}
              onChange={(e) => setGroupSearch(e.target.value)}
              placeholder="Search by group name or code…"
              className="w-full bg-transparent py-3 text-sm text-[#171717] outline-none placeholder:text-[#171717]/40"
            />
          </div>
          {groupsLoading ? (
            <p className="text-sm text-[#171717]/50">Loading groups…</p>
          ) : groupsError ? (
            <p className="text-sm text-red-500">{groupError.message}</p>
          ) : filteredGroups.length ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {filteredGroups.map((group: any) => (
                <article
                  key={group.id}
                  className="group flex flex-col rounded-2xl border border-black/10 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D8CCFF] hover:shadow-[0_12px_28px_rgba(23,23,23,0.06)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-anton text-2xl uppercase tracking-wide text-[#171717]">
                        {group.groupName}
                      </h2>
                      <p className="mt-1 font-mono text-xs text-[#171717]/50">
                        Code: {group.groupCode}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fafafa]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#D8CCFF]" />
                      Joined
                    </span>
                  </div>
                  <p className="mt-3 min-h-10 text-sm text-[#171717]/60">
                    {group.description || "No group description added."}
                  </p>
                  <div className="my-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#fafafa] p-3.5 ring-1 ring-black/5">
                      <p className="text-[11px] font-medium text-[#171717]/50">
                        Monthly contribution
                      </p>
                      <p className="mt-1 font-anton text-xl tracking-wide text-[#171717]">
                        {money(Number(group.monthlyContribution || 0))}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#fafafa] p-3.5 ring-1 ring-black/5">
                      <p className="text-[11px] font-medium text-[#171717]/50">
                        Total contributions
                      </p>
                      <p className="mt-1 font-anton text-xl tracking-wide text-[#171717]">
                        {money(Number(group.totalAmount || 0))}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#fafafa] p-3.5 ring-1 ring-black/5">
                      <p className="text-[11px] font-medium text-[#171717]/50">
                        Members
                      </p>
                      <p className="mt-1 font-semibold text-[#171717]">
                        {group.groupmember?.length || 0}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#fafafa] p-3.5 ring-1 ring-black/5">
                      <p className="text-[11px] font-medium text-[#171717]/50">
                        Monthly due date
                      </p>
                      <p className="mt-1 font-semibold text-[#171717]">
                        {group.dueDate
                          ? new Date(group.dueDate).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "Not set"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => router.push(`/group/${group.groupCode}`)}
                    className="group/btn relative isolate mt-auto inline-flex w-full items-center justify-between overflow-hidden rounded-xl bg-[#171717] px-4 py-3 text-sm font-medium text-[#fafafa] transition-all duration-500 ease-out hover:text-[#171717]"
                  >
                    <span className="absolute inset-0 -z-10 translate-y-full bg-[#D8CCFF] transition-transform duration-500 ease-out group-hover/btn:translate-y-0" />
                    <span className="relative z-10">Open group workspace</span>
                    <ExternalLink size={15} className="relative z-10" />
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No matching groups"
              detail="Try another search or create a new savings group."
            />
          )}
        </div>
      );

    if (page === "payout") {
      const payoutTransactions = transactions.filter(
        (item) => item.type === "PAYOUT"
      );
      const successfulPayouts = payoutTransactions.filter(
        (item) => item.status === "SUCCESS"
      );
      const pendingPayouts = payoutTransactions.filter(
        (item) => item.status === "PENDING"
      );
      const payoutTotal = successfulPayouts.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      );

      return (
        <div>
          <PanelHeader
            title="Payouts"
            description="Track emergency-fund payouts received from your groups and check their payment status."
            action={
              <button
                onClick={refresh}
                className="inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm font-medium text-[#171717] transition hover:border-[#171717]"
              >
                <RefreshCw size={15} /> Refresh
              </button>
            }
          />
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Total received"
              value={money(payoutTotal)}
              detail="Successfully completed payouts"
              icon={CheckCircle2}
            />
            <StatCard
              label="Pending payouts"
              value={String(pendingPayouts.length)}
              detail={
                money(
                  pendingPayouts.reduce(
                    (sum, item) => sum + Number(item.amount || 0),
                    0
                  )
                ) + " awaiting confirmation"
              }
              icon={Clock3}
            />
            <StatCard
              label="Payout transactions"
              value={String(payoutTransactions.length)}
              detail="All payout records"
              icon={CreditCard}
            />
          </div>
          {transactionsLoading ? (
            <p className="text-sm text-[#171717]/50">Loading payouts…</p>
          ) : transactionsError ? (
            <p className="text-sm text-red-500">{transactionsError}</p>
          ) : (
            transactionRows(payoutTransactions)
          )}
        </div>
      );
    }

    if (page === "friend")
      return (
        <div>
          <PanelHeader
            title="Friends"
            description="Connect with people on ShareWallet using their unique customer ID."
          />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!friendCode.trim()) return;
              addFriendMutation.mutate({ coustumerId: friendCode.trim() });
            }}
            className="mb-6 flex flex-col gap-3 rounded-2xl border border-black/10 bg-white p-4 sm:flex-row"
          >
            <input
              value={friendCode}
              onChange={(e) => setFriendCode(e.target.value)}
              placeholder="Enter friend customer ID"
              className="min-w-0 flex-1 rounded-xl border border-black/10 bg-[#fafafa] px-4 py-3 text-sm text-[#171717] outline-none transition placeholder:text-[#171717]/40 focus:border-[#171717] focus:bg-white"
            />
            <button
              disabled={addFriendMutation.isPending || !friendCode.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 py-3 text-sm font-medium text-[#fafafa] transition hover:bg-[#171717]/85 disabled:opacity-40"
            >
              <UserPlus size={16} />
              {addFriendMutation.isPending ? "Sending…" : "Add friend"}
            </button>
          </form>
          <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-black/10 bg-white px-4 focus-within:border-[#171717]">
            <Search size={16} className="text-[#171717]/40" />
            <input
              value={friendSearch}
              onChange={(e) => setFriendSearch(e.target.value)}
              placeholder="Search friends…"
              className="w-full bg-transparent py-3 text-sm text-[#171717] outline-none placeholder:text-[#171717]/40"
            />
          </div>
          {friendsLoading ? (
            <p className="text-sm text-[#171717]/50">Loading friends…</p>
          ) : friendsError ? (
            <p className="text-sm text-red-500">{friendError.message}</p>
          ) : filteredFriends.length ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredFriends.map((friend: any) => (
                <div
                  key={friend.receiver?.coustumerId}
                  className="flex items-center gap-3.5 rounded-2xl border border-black/10 bg-white p-4 transition hover:border-[#D8CCFF]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D8CCFF] font-anton text-lg text-[#171717]">
                    {friend.receiver?.userdetails?.name
                      ?.charAt(0)
                      ?.toUpperCase() || "?"}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#171717]">
                      {friend.receiver?.userdetails?.name ||
                        "Profile not completed"}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[#171717]/50">
                      {friend.receiver?.coustumerId}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No friends found"
              detail="Add a friend using their ShareWallet customer ID."
            />
          )}
        </div>
      );

    if (page === "contribution")
      return (
        <div>
          <PanelHeader
            title="Contributions"
            description="Review your contribution payments and their latest payment status."
            action={
              <button
                onClick={refresh}
                className="inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm font-medium text-[#171717] transition hover:border-[#171717]"
              >
                <RefreshCw size={15} /> Refresh
              </button>
            }
          />
          <div className="mb-5 grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Successful contributions"
              value={money(totalContributed)}
              detail="Based on successful transactions"
              icon={CheckCircle2}
            />
            <StatCard
              label="Pending transactions"
              value={String(pendingTransactions.length)}
              detail={
                money(
                  pendingTransactions.reduce(
                    (s, t) => s + Number(t.amount || 0),
                    0
                  )
                ) + " pending amount"
              }
              icon={Clock3}
            />
            <StatCard
              label="Total payouts"
              value={money(totalPayouts)}
              detail="Successful payouts"
              icon={CreditCard}
            />
          </div>
          <div className="mb-4 flex flex-wrap gap-2">
            {["ALL", "CONTRIBUTION", "PENDING", "SUCCESS", "FAILED"].map(
              (filter) => (
                <button
                  key={filter}
                  onClick={() => setTransactionFilter(filter)}
                  className={`rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition ${
                    transactionFilter === filter
                      ? "bg-[#171717] text-[#fafafa]"
                      : "border border-black/10 bg-white text-[#171717]/60 hover:border-[#171717] hover:text-[#171717]"
                  }`}
                >
                  {filter === "ALL" ? "All" : filter}
                </button>
              )
            )}
          </div>
          {transactionsLoading ? (
            <p className="text-sm text-[#171717]/50">Loading payments…</p>
          ) : transactionsError ? (
            <p className="text-sm text-red-500">{transactionsError}</p>
          ) : (
            transactionRows(filteredTransactions)
          )}
        </div>
      );

    if (page === "activity")
      return (
        <div>
          <PanelHeader
            title="Activity"
            description="A chronological timeline of your recent payments and group transactions."
            action={
              <button
                onClick={refresh}
                className="inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm font-medium text-[#171717] transition hover:border-[#171717]"
              >
                <RefreshCw size={15} /> Refresh
              </button>
            }
          />
          {transactionsLoading ? (
            <p className="text-sm text-[#171717]/50">Loading activity…</p>
          ) : transactionsError ? (
            <p className="text-sm text-red-500">{transactionsError}</p>
          ) : (
            transactionRows(transactions)
          )}
        </div>
      );

    if (page === "notification")
      return (
        <div>
          <PanelHeader
            title="Notifications"
            description="Payment updates and important activity from your ShareWallet account."
            action={
              <div className="flex flex-wrap gap-2">
                {notifications.some((item) => !item.read) && (
                  <button
                    onClick={() => markNotificationRead()}
                    className="rounded-xl bg-[#171717] px-4 py-2.5 text-sm font-medium text-[#fafafa] transition hover:bg-[#171717]/85"
                  >
                    Mark all as read
                  </button>
                )}
                <button
                  onClick={refresh}
                  className="inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm font-medium text-[#171717] transition hover:border-[#171717]"
                >
                  <RefreshCw size={15} /> Refresh
                </button>
              </div>
            }
          />
          {notificationsLoading ? (
            <p className="text-sm text-[#171717]/50">Loading notifications…</p>
          ) : notificationsError ? (
            <p className="text-sm text-red-500">{notificationsError}</p>
          ) : notifications.length ? (
            <div className="space-y-3">
              {notifications.map((item) => (
                <article
                  key={item.id}
                  className={`flex gap-3.5 rounded-2xl border p-4 transition ${
                    item.read
                      ? "border-black/10 bg-white"
                      : "border-[#D8CCFF] bg-[#D8CCFF]/20"
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      item.read ? "bg-black/20" : "bg-[#171717]"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[#171717]">
                        {item.title}
                      </p>
                      {!item.read && (
                        <span className="rounded-full bg-[#171717] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#D8CCFF]">
                          NEW
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-[#171717]/65">
                      {item.message}
                    </p>
                    {item.group?.groupName && (
                      <p className="mt-1 text-xs font-medium text-[#171717]/50">
                        Group: {item.group.groupName}
                      </p>
                    )}
                    <p className="mt-2 text-[11px] text-[#171717]/40">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {!item.read && (
                    <button
                      onClick={() => markNotificationRead(item.id)}
                      className="shrink-0 self-center rounded-xl border border-black/10 bg-white px-3 py-2 text-xs font-medium text-[#171717] transition hover:border-[#171717]"
                    >
                      Mark read
                    </button>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="You're all caught up"
              detail="New payment and account updates will appear here."
            />
          )}
        </div>
      );

    if (page === "profile")
      return (
        <div className="space-y-6">
          <PanelHeader
            title="My Profile"
            description="Your ShareWallet account identity and personal details."
          />
          {profileLoading ? (
            <div className="max-w-3xl animate-pulse rounded-2xl border border-black/10 bg-white p-6">
              <div className="h-14 w-14 rounded-xl bg-black/5" />
              <div className="mt-5 h-5 w-40 rounded bg-black/5" />
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="h-16 rounded-xl bg-black/5" />
                ))}
              </div>
            </div>
          ) : profileError ? (
            <div className="max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              {profileErrorObj?.message || "Unable to load profile details."}
            </div>
          ) : profile ? (
            <section className="max-w-3xl overflow-hidden rounded-2xl border border-black/10 bg-white">
              <div className="flex flex-col gap-5 border-b border-black/10 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#D8CCFF] font-anton text-2xl text-[#171717]">
                    {profile.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#171717]/45">
                      Account profile
                    </p>
                    <h2 className="truncate font-anton text-2xl uppercase tracking-wide text-[#171717]">
                      {profile.name || "ShareWallet member"}
                    </h2>
                    <p className="mt-0.5 text-sm text-[#171717]/55">
                      ShareWallet member
                    </p>
                  </div>
                </div>
                <a
                  href="/profile/edit"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#171717] px-4 py-2.5 text-sm font-medium text-[#fafafa] transition hover:bg-[#171717]/85"
                >
                  <UserRound size={16} /> Edit profile
                </a>
              </div>

              <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
                {[
                  { label: "Full name", value: profile.name || "—" },
                  {
                    label: "Customer ID",
                    value: profile.user?.coustumerId || "—",
                  },
                  {
                    label: "Mobile number",
                    value: profile.mobileNumber || "—",
                  },
                  {
                    label: "Date of birth",
                    value: profile.dateOfbirth
                      ? new Date(profile.dateOfbirth).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )
                      : "Not added",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="min-w-0 rounded-xl border border-black/10 bg-[#fafafa] px-4 py-3.5"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/45">
                      {item.label}
                    </p>
                    <p
                      className={`mt-1.5 break-words text-sm font-semibold text-[#171717] sm:text-[15px] ${
                        item.label === "Customer ID"
                          ? "font-mono tracking-wide"
                          : ""
                      }`}
                    >
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 px-5 py-4 sm:px-7">
                <p className="text-xs text-[#171717]/50">
                  Keep your account information up to date.
                </p>
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#171717]/60">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D8CCFF]" />
                  Account details
                </span>
              </div>
            </section>
          ) : (
            <EmptyState
              title="Profile details unavailable"
              detail="Complete your profile from the dashboard navigation."
            />
          )}
        </div>
      );

    return (
      <div>
        <PanelHeader
          title="Settings"
          description="Account access and security controls."
        />
        <div className="max-w-2xl space-y-4">
          <div className="flex items-start gap-4 rounded-2xl border border-black/10 bg-white p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D8CCFF] text-[#171717]">
              <ShieldCheck size={20} />
            </span>
            <div>
              <h2 className="font-semibold text-[#171717]">Account security</h2>
              <p className="mt-1 text-sm text-[#171717]/60">
                Your account uses the existing authenticated ShareWallet
                session. Sign out when you finish using a shared device.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-4 rounded-2xl border border-black/10 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-[#171717]">Change password</h2>
              <p className="mt-1 text-sm text-[#171717]/60">
                Update your password after confirming your current password.
              </p>
            </div>
            <a
              href="/change-password"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#171717] px-4 py-2.5 text-sm font-medium text-[#fafafa] transition hover:bg-[#171717]/85"
            >
              Change password
            </a>
          </div>
          <div className="flex flex-col gap-4 rounded-2xl border border-black/10 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-[#171717]">Sign out</h2>
              <p className="mt-1 text-sm text-[#171717]/60">
                End your current ShareWallet session on this device.
              </p>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/signin" })}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
            >
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </div>
      </div>
    );
  };

  const sectionComponents = {
    group: GroupsSection,
    friend: FriendsSection,
    contribution: ContributionSection,
    activity: ActivitySection,
    payout: ActivitySection,
    notification: NotificationsSection,
    profile: ProfileSection,
    setting: SettingsSection,
  };

  const renderContent = () => {
    if (page === "home") return renderSectionContent();
    const Section = sectionComponents[page as keyof typeof sectionComponents];
    return Section ? (
      <Section>{renderSectionContent()}</Section>
    ) : (
      renderSectionContent()
    );
  };

  return (
    <div className="flex h-dvh min-h-dvh flex-col overflow-hidden bg-[#fafafa] text-[#171717]">
      <LoginNavbar />
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain bg-[#fafafa] p-4 pb-32 sm:p-6 sm:pb-32 lg:p-10 lg:pb-32">
          <div className="mb-6 flex justify-end">
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new Event("sharewallet:start-tour"))
              }
              className="group relative isolate inline-flex items-center gap-2 overflow-hidden rounded-xl border border-black/15 bg-white px-4 py-2.5 text-xs font-medium text-[#171717] transition-all duration-500 ease-out hover:border-[#171717] active:scale-[0.97]"
            >
              <span className="absolute inset-0 -z-10 translate-y-full bg-[#171717] transition-transform duration-500 ease-out group-hover:translate-y-0" />
              <span className="relative z-10 inline-flex items-center gap-2 transition-colors duration-500 group-hover:text-white">
                <Compass size={16} />
                Take Tour
              </span>
            </button>
          </div>
          {renderContent()}
        </main>

        {/* Bottom Floating Dock */}
        <nav
          aria-label="Dashboard navigation"
          className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-24px)] max-w-max -translate-x-1/2 rounded-full border border-white/10 bg-[#121212] p-2 shadow-[0_12px_45px_rgba(0,0,0,0.25)] backdrop-blur-xl"
        >
          <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = page === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPage(item.id)}
                  data-tour={`nav-${item.id}`}
                  aria-current={isActive ? "page" : undefined}
                  title={item.label}
                  className={`group relative isolate flex h-11 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full px-3 py-3 text-xs font-medium transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:px-4 focus-visible:px-4 ${
                    isActive ? "text-black" : "text-white hover:text-black"
                  }`}
                >
                  <span
                    className={`absolute inset-0 -z-10 rounded-full bg-[#D8CCFF] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? "scale-100 opacity-100"
                        : "scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100"
                    }`}
                  />
                  <Icon
                    size={18}
                    strokeWidth={2}
                    className={`relative z-10 transition-transform duration-500 ${
                      isActive ? "scale-110" : "group-hover:scale-110"
                    }`}
                  />
                  <span
                    className={`relative z-10 max-w-0 -translate-x-1 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:max-w-28 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:max-w-28 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 ${
                      isActive ? "max-w-28 translate-x-0 opacity-100" : ""
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
      <DashboardTour />
    </div>
  );
}