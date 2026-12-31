"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import LoginNavbar from "@/components/loginNavbar";
import {
  ArrowDownLeft,
  ArrowUpRight,
  RotateCcw,
  CheckCircle2,
  Clock3,
  XCircle,
  IndianRupee,
  Users,
  Wallet,
  TrendingUp,
  FileText,
  RefreshCw,
} from "lucide-react";

type RequestStats = {
  id: string;
  reason: string;
  amount: number;
  collectedAmount: number;
  remainingAmount: number;
  collectionPercentage: number;
  totalApprovals: number;
  approvedApprovals: number;
  rejectedApprovals: number;
  pendingApprovals: number;
  allApproved: boolean;
};

type DashboardData = {
  summary: {
    totalContributions: number;
    totalPayouts: number;
    totalRefunds: number;
    totalRepayments: number;
    netFlow: number;
    totalRequests: number;
  };
  requests: RequestStats[];
};

export default function FinancialDashboardPage() {
  const params = useParams();
  const groupCode = params.groupCode as string;

  const {
    data,
    isPending: loading,
    isFetching,
    error: queryError,
    refetch: fetchDashboard,
  } = useQuery<DashboardData>({
    queryKey: ["group-financial-dashboard", groupCode],
    queryFn: async () => {
      const response = await fetch(
        `/api/group/${encodeURIComponent(groupCode)}/financial-dashboard`,
        { cache: "no-store" }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.error || "Failed to load financial dashboard");
      }
      return result;
    },
    enabled: !!groupCode,
    staleTime: 5_000,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });

  const error = queryError instanceof Error ? queryError.message : "";

  function money(amount: number) {
    return Number(amount || 0).toLocaleString("en-IN");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] text-[#171717]">
        <LoginNavbar />
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-black/5" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-black/5"
              />
            ))}
          </div>
          <div className="mt-6 h-36 animate-pulse rounded-2xl bg-black/5" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#fafafa] text-[#171717]">
        <LoginNavbar />
        <div className="mx-auto max-w-md px-4 py-20">
          <div className="rounded-2xl border border-red-200 bg-white p-7 text-center">
            <XCircle size={38} className="mx-auto text-red-500" />
            <h2 className="mt-4 font-anton text-2xl uppercase tracking-wide text-[#171717]">
              Unable to load dashboard
            </h2>
            <p className="mt-2 text-sm text-[#171717]/60">{error}</p>
            <button
              type="button"
              onClick={() => fetchDashboard()}
              className="mt-5 rounded-xl bg-[#171717] px-5 py-2.5 text-xs font-semibold text-[#fafafa] transition hover:bg-[#171717]/85"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const {
    totalContributions,
    totalPayouts,
    totalRefunds,
    totalRepayments,
    netFlow,
    totalRequests,
  } = data.summary;

  const summaryCards = [
    {
      label: "Contributions",
      value: `₹${money(totalContributions)}`,
      detail: "Money collected",
      icon: ArrowUpRight,
      accent: "bg-[#D8CCFF] text-[#171717]",
    },
    {
      label: "Payouts",
      value: `₹${money(totalPayouts)}`,
      detail: "Money paid out",
      icon: ArrowDownLeft,
      accent: "bg-[#fafafa] text-[#171717] ring-1 ring-black/10",
    },
    {
      label: "Refunds",
      value: `₹${money(totalRefunds)}`,
      detail: "Money refunded",
      icon: RotateCcw,
      accent: "bg-[#fafafa] text-[#171717] ring-1 ring-black/10",
    },
    {
      label: "Repayments",
      value: `₹${money(totalRepayments)}`,
      detail: "Loan repayments received",
      icon: ArrowUpRight,
      accent: "bg-[#D8CCFF]/60 text-[#171717]",
    },
    {
      label: "Net Flow",
      value: `₹${money(netFlow)}`,
      detail: "Current group flow",
      icon: TrendingUp,
      accent: "bg-[#171717] text-[#D8CCFF]",
      valueClass: netFlow >= 0 ? "text-[#171717]" : "text-red-600",
    },
    {
      label: "Requests",
      value: `${totalRequests}`,
      detail: "Total money requests",
      icon: FileText,
      accent: "bg-[#fafafa] text-[#171717] ring-1 ring-black/10",
    },
  ];

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#fafafa] text-[#171717]">
      <div className="relative z-20">
        <LoginNavbar />
      </div>

      <main className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-9">
        {/* Page Header */}
        <div className="mb-8 flex flex-col gap-5 border-b border-black/10 pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#171717]/45">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D8CCFF]" />
              ShareWallet <span className="text-[#171717]/30">/</span> Financial
              Dashboard
            </div>
            <h1 className="font-anton text-4xl uppercase leading-none tracking-wide text-[#171717] sm:text-5xl">
              Financial Dashboard
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-6 text-[#171717]/60">
              Track your group’s complete financial activity, collections, and
              approvals in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 font-mono text-xs font-semibold text-[#171717] ring-1 ring-black/10">
              {groupCode}
            </span>
            <button
              type="button"
              onClick={() => fetchDashboard()}
              disabled={isFetching}
              className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-4 py-2 text-xs font-semibold text-[#fafafa] transition hover:bg-[#171717]/85 disabled:opacity-60"
            >
              <RefreshCw
                size={13}
                className={isFetching ? "animate-spin" : ""}
              />
              {isFetching ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-2xl border border-black/10 bg-white p-5 transition hover:border-[#D8CCFF]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}
                  >
                    <Icon size={17} />
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/45">
                    {card.label}
                  </span>
                </div>

                <p
                  className={`mt-5 font-anton text-2xl tracking-wide ${
                    card.valueClass || "text-[#171717]"
                  }`}
                >
                  {card.value}
                </p>

                <p className="mt-1 text-xs text-[#171717]/50">{card.detail}</p>
              </div>
            );
          })}
        </div>

        {/* Group Net Balance Banner */}
        <div className="mb-8 rounded-2xl border border-[#171717] bg-[#171717] p-6 text-[#fafafa] md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D8CCFF]">
                Group net balance
              </p>
              <h2 className="mt-2 font-anton text-4xl tracking-wide text-white sm:text-5xl">
                ₹{money(netFlow)}
              </h2>
              <p className="mt-2 text-xs text-white/60">
                Contributions − payouts − refunds + repayments
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#D8CCFF]">
              <Wallet size={26} />
            </div>
          </div>
        </div>

        {/* Money Requests Section */}
        <section className="mb-8 rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
          <div className="mb-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]/45">
              Collection & approvals
            </p>
            <h2 className="mt-1 font-anton text-2xl uppercase tracking-wide text-[#171717]">
              Money Requests
            </h2>
            <p className="mt-1 text-xs text-[#171717]/55">
              Live collection progress and member approval status.
            </p>
          </div>

          {data.requests.length === 0 ? (
            <div className="rounded-xl border border-dashed border-black/15 bg-[#fafafa] px-5 py-14 text-center">
              <FileText size={32} className="mx-auto text-[#171717]/25" />
              <h3 className="mt-3 text-sm font-semibold text-[#171717]">
                No money requests
              </h3>
              <p className="mt-1 text-xs text-[#171717]/55">
                Requests created in this group will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {data.requests.map((request) => {
                const progress = Math.min(
                  Math.max(request.collectionPercentage || 0, 0),
                  100
                );

                return (
                  <div
                    key={request.id}
                    className="rounded-xl border border-black/8 bg-[#fafafa] p-5 transition hover:border-[#D8CCFF] hover:bg-white"
                  >
                    {/* Request Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D8CCFF] text-[#171717]">
                          <IndianRupee size={18} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-[#171717]">
                            {request.reason}
                          </h3>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-[#171717]/45">
                            {request.id}
                          </p>
                        </div>
                      </div>

                      {request.allApproved ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#171717] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#fafafa]">
                          <CheckCircle2 size={12} className="text-[#D8CCFF]" />
                          Approved
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#D8CCFF]/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#171717]">
                          <Clock3 size={12} />
                          Pending
                        </span>
                      )}
                    </div>

                    {/* Amount Breakdown */}
                    <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-white p-3.5 ring-1 ring-black/6">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#171717]/45">
                          Requested
                        </p>
                        <p className="mt-1 font-anton text-lg tracking-wide text-[#171717]">
                          ₹{money(request.amount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#171717]/45">
                          Collected
                        </p>
                        <p className="mt-1 font-anton text-lg tracking-wide text-[#171717]">
                          ₹{money(request.collectedAmount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#171717]/45">
                          Remaining
                        </p>
                        <p className="mt-1 font-anton text-lg tracking-wide text-[#171717]/60">
                          ₹{money(request.remainingAmount)}
                        </p>
                      </div>
                    </div>

                    {/* Collection Progress */}
                    <div className="mt-5">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="font-medium text-[#171717]/60">
                          Collection progress
                        </span>
                        <span className="font-semibold text-[#171717]">
                          {progress.toFixed(0)}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-black/8">
                        <div
                          className="h-full rounded-full bg-[#171717] transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Approval Stats */}
                    <div className="mt-5 border-t border-black/8 pt-4">
                      <div className="mb-3 flex items-center gap-2 text-[#171717]/70">
                        <Users size={14} />
                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">
                          Approval Status
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="rounded-xl bg-[#171717] p-3 text-[#fafafa]">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#D8CCFF]">
                            Approved
                          </p>
                          <p className="mt-1 font-anton text-xl tracking-wide">
                            {request.approvedApprovals}
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#D8CCFF]/45 p-3 text-[#171717]">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#171717]/60">
                            Pending
                          </p>
                          <p className="mt-1 font-anton text-xl tracking-wide">
                            {request.pendingApprovals}
                          </p>
                        </div>

                        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-red-700">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-red-600/80">
                            Rejected
                          </p>
                          <p className="mt-1 font-anton text-xl tracking-wide">
                            {request.rejectedApprovals}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Completion Badge */}
                    {request.collectionPercentage >= 100 &&
                      request.allApproved && (
                        <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#D8CCFF]/50 px-3.5 py-2.5 text-xs font-semibold text-[#171717]">
                          <CheckCircle2 size={15} />
                          Request ready for payout
                        </div>
                      )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Quick Navigation */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href={`/group/${groupCode}/transactions`}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-black/10 bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#171717]"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D8CCFF] text-[#171717]">
                <IndianRupee size={19} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#171717]">
                  View Transactions
                </h3>
                <p className="mt-0.5 text-xs text-[#171717]/55">
                  See complete transaction history.
                </p>
              </div>
            </div>
            <ArrowUpRight
              size={16}
              className="text-[#171717]/40 transition group-hover:text-[#171717]"
            />
          </Link>

          <Link
            href={`/group/${groupCode}`}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-black/10 bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#171717]"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#171717] text-[#D8CCFF]">
                <Users size={19} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#171717]">
                  Back to Group
                </h3>
                <p className="mt-0.5 text-xs text-[#171717]/55">
                  Return to your group workspace.
                </p>
              </div>
            </div>
            <ArrowUpRight
              size={16}
              className="text-[#171717]/40 transition group-hover:text-[#171717]"
            />
          </Link>
        </div>
      </main>
    </div>
  );
}