"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useParams, useRouter } from "next/navigation";
import LoginNavbar from "@/components/loginNavbar";
import {
  useContributionDetail,
  useGroupContribution,
} from "@/hooks/useGroupContribution";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { contribution } from "@/services/contribution.service";
import { toast } from "sonner";
import { sendRequest, updateRequestApproval } from "@/services/request.service";
import type { SendRequestPayload } from "@/types/request";
import { useGroupRequests } from "@/hooks/useGroupRequests";
import {
  ArrowUpRight,
  Copy,
  Plus,
  MessageCircle,
  IndianRupee,
  X,
} from "lucide-react";

export default function GroupPage() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [reason, setReason] = useState("");
  const [amount, setAmount] = useState("");
  const [openContri, setOpenContri] = useState(false);
  const [openRequest, setOpenRequest] = useState(false);
  const [portalMounted, setPortalMounted] = useState(false);
  useEffect(() => setPortalMounted(true), []);
  const [activityFilter, setActivityFilter] = useState<"ALL" | "CONTRIBUTIONS" | "REQUESTS">("ALL");
  const params = useParams();
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [processingRequest, setProcessingRequest] = useState<{
    id: string;
    status: "ACCEPTED" | "REJECTED";
  } | null>(null);
  const groupCode = params.groupCode as string;
  const router = useRouter();

  const {
    data: groupDetails,
    isPending: isGroupDetailsPending,
    isError: isGroupDetailsError,
    error: errorGroupDetails,
  } = useGroupContribution(groupCode);

  const availableGroupBalance = Number(groupDetails?.totalAmount ?? 0);
  const enteredRequestAmount = Number(amount);
  const requestExceedsBalance =
    amount !== "" &&
    Number.isFinite(enteredRequestAmount) &&
    enteredRequestAmount > availableGroupBalance;

  const {
    data: contributionDetails,
    isPending: isContributionPending,
    isError: isContributionError,
    error: errorContribution,
  } = useContributionDetail(groupCode);

  const {
    data: groupRequests,
    isPending: isRequestsPending,
    isError: isRequestsError,
    error: errorRequests,
  } = useGroupRequests(groupCode);

  const queryClient = useQueryClient();
  const { data: financialSummary } = useQuery<{
    totalContributions: number;
    contributionCount: number;
    pendingContributionAmount: number;
    pendingContributionCount: number;
    totalPayouts: number;
    totalRefunds: number;
    netFlow: number;
    totalRequests: number;
  }>({
    queryKey: ["group-financial-summary", groupCode],
    queryFn: async () => {
      const response = await fetch(
        `/api/group/${encodeURIComponent(groupCode)}/financial-dashboard`,
        { cache: "no-store" }
      );
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Unable to load group finances");
      return result.summary;
    },
    enabled: !!groupCode,
    staleTime: 5_000,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });

  const money = (value: number) => Number(value || 0).toLocaleString("en-IN");

  const mutation = useMutation({
    mutationFn: contribution,
    onSuccess: async (data) => {
      try {
        if (!data.contribution?.id) {
          throw new Error("Contribution record was not returned by the server.");
        }

        const orderResponse = await fetch("/api/payment/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contributionId: data.contribution.id }),
        });
        const orderData = await orderResponse.json();
        if (!orderResponse.ok) {
          throw new Error(orderData.error || "Unable to create Cashfree order.");
        }
        if (!orderData.paymentSessionId) {
          throw new Error("Cashfree payment session was not created.");
        }

        if (!window.Cashfree) {
          await new Promise<void>((resolve, reject) => {
            const existing =
              document.querySelector<HTMLScriptElement>("#cashfree-sdk");
            const script = existing || document.createElement("script");
            const onLoad = () =>
              window.Cashfree
                ? resolve()
                : reject(new Error("Cashfree SDK failed to initialize."));
            const onError = () =>
              reject(new Error("Unable to load Cashfree SDK."));
            script.addEventListener("load", onLoad, { once: true });
            script.addEventListener("error", onError, { once: true });
            if (!existing) {
              script.id = "cashfree-sdk";
              script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
              script.async = true;
              document.head.appendChild(script);
            }
          });
        }

        if (!window.Cashfree) throw new Error("Cashfree SDK is unavailable.");
        const cashfree = window.Cashfree({
          mode:
            process.env.NEXT_PUBLIC_CASHFREE_ENV === "production"
              ? "production"
              : "sandbox",
        });
        setOpenContri(false);
        await cashfree.checkout({
          paymentSessionId: orderData.paymentSessionId,
          redirectTarget: "_self",
        });
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to start Cashfree payment."
        );
      }
      queryClient.invalidateQueries({ queryKey: ["group", groupCode] });
      queryClient.invalidateQueries({ queryKey: ["contribution", groupCode] });
      queryClient.invalidateQueries({
        queryKey: ["group-financial-summary", groupCode],
      });
      queryClient.invalidateQueries({
        queryKey: ["group-financial-dashboard", groupCode],
      });
      queryClient.invalidateQueries({
        queryKey: ["group-transactions", groupCode],
      });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      setOpenContri(false);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const requestMutation = useMutation({
    mutationFn: ({
      groupCode,
      data,
    }: {
      groupCode: string;
      data: SendRequestPayload;
    }) => sendRequest(groupCode, data),

    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["group", groupCode] });
      queryClient.invalidateQueries({ queryKey: ["requests", groupCode] });
      queryClient.invalidateQueries({
        queryKey: ["group-financial-summary", groupCode],
      });
      queryClient.invalidateQueries({
        queryKey: ["group-financial-dashboard", groupCode],
      });
      setOpenRequest(false);
    },

    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const updateRequestMutation = useMutation({
    mutationFn: ({
      groupCode,
      requestId,
      status,
    }: {
      groupCode: string;
      requestId: string;
      status: "ACCEPTED" | "REJECTED";
    }) =>
      updateRequestApproval(groupCode, requestId, {
        status: status === "ACCEPTED" ? "APPROVED" : "REJECTED",
      }),

    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["requests", groupCode] });
      queryClient.invalidateQueries({
        queryKey: ["group-financial-summary", groupCode],
      });
      queryClient.invalidateQueries({
        queryKey: ["group-financial-dashboard", groupCode],
      });
      setProcessingRequest(null);
    },

    onError: (error: Error) => {
      toast.error(error.message);
      setProcessingRequest(null);
    },
  });

  const handleSendRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const requestedAmount = Number(amount);
    const availableBalance = availableGroupBalance;
    if (!Number.isSafeInteger(requestedAmount) || requestedAmount <= 0) {
      toast.error("Enter a valid whole-number amount.");
      return;
    }
    if (requestedAmount > availableBalance) {
      toast.error(
        `You can request up to ₹${money(availableBalance)} from the group wallet.`
      );
      return;
    }

    requestMutation.mutate({
      groupCode,
      data: {
        reason,
        amount,
        month,
      },
    });
  };

  const handleContribution = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      groupCode,
      amount: groupDetails?.monthlyContribution ?? 0,
      month,
    });
  };

  if (isGroupDetailsPending || isContributionPending || isRequestsPending) {
    return (
      <div className="min-h-screen bg-[#fafafa] text-[#171717]">
        <LoginNavbar />
        <div className="mx-auto max-w-360 px-4 py-10 sm:px-6 lg:px-10">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-black/5" />
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-black/5"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isGroupDetailsError || isContributionError || isRequestsError) {
    return (
      <div className="min-h-screen bg-[#fafafa] text-[#171717]">
        <LoginNavbar />
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <p className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {errorGroupDetails?.message ||
              errorContribution?.message ||
              errorRequests?.message}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#fafafa] text-[#171717]">
      <div className="relative z-20">
        <LoginNavbar />
      </div>

      <main className="relative z-10 mx-auto w-full max-w-360 px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-9">
        {/* Page Header */}
        <div className="mb-8 flex flex-col gap-5 border-b border-black/10 pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#171717]/45">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D8CCFF]" />
              ShareWallet <span className="text-[#171717]/30">/</span> Savings
              group
            </div>
            <h1 className="wrap-break-word font-anton text-4xl uppercase leading-none tracking-wide text-[#171717] sm:text-5xl">
              {groupDetails.groupName}
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-6 text-[#171717]/60">
              A shared space to save together, stay on track and manage your
              group money.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fafafa]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D8CCFF]" />
              Group active
            </span>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(groupDetails.groupCode);
                  toast.success("Group code copied");
                } catch {
                  toast.error("Unable to copy group code");
                }
              }}
              className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-[#171717] transition hover:border-[#171717]"
            >
              <span className="font-mono">{groupDetails.groupCode}</span>
              <Copy size={13} className="text-[#171717]/60" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          {/* Left Main Column */}
          <section className="min-w-0 space-y-6">
            {/* Top KPI Row */}
            {/* Group Pool Account (Virtual Account / Escrow) */}
            <div className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]/45">
                    Escrow Pool Account
                  </p>
                  <h2 className="mt-1 font-anton text-2xl uppercase tracking-wide text-[#171717]">
                    Group Virtual Account (VAN)
                  </h2>
                  <p className="mt-1 text-xs text-[#171717]/60">
                    ShareWallet’s dedicated virtual account for this group’s pooled funds.
                  </p>
                </div>

                <span
                  className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                    groupDetails.escrowStatus === "ACTIVE"
                      ? "bg-[#171717] text-[#fafafa]"
                      : groupDetails.escrowStatus === "FAILED"
                      ? "bg-red-50 text-red-600 ring-1 ring-red-200"
                      : "bg-[#D8CCFF]/60 text-[#171717]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      groupDetails.escrowStatus === "ACTIVE"
                        ? "bg-[#D8CCFF]"
                        : groupDetails.escrowStatus === "FAILED"
                        ? "bg-red-500"
                        : "bg-[#171717]"
                    }`}
                  />
                  {groupDetails.escrowStatus || "PENDING"}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-black/8 bg-[#fafafa] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/45">
                    Virtual Account Number
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <p className="truncate font-mono text-sm font-semibold text-[#171717]">
                      {groupDetails.virtualAccountNumber || "Not generated"}
                    </p>
                    {groupDetails.virtualAccountNumber && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(
                              groupDetails.virtualAccountNumber!
                            );
                            toast.success("Virtual account number copied");
                          } catch {
                            toast.error("Unable to copy account number");
                          }
                        }}
                        className="rounded-lg border border-black/10 bg-white p-1.5 text-[#171717]/70 transition hover:border-[#171717] hover:text-[#171717]"
                        aria-label="Copy Virtual Account Number"
                      >
                        <Copy size={13} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-black/8 bg-[#fafafa] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/45">
                    IFSC Code
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <p className="truncate font-mono text-sm font-semibold text-[#171717]">
                      {groupDetails.virtualIfsc || "—"}
                    </p>
                    {groupDetails.virtualIfsc && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(
                              groupDetails.virtualIfsc!
                            );
                            toast.success("IFSC code copied");
                          } catch {
                            toast.error("Unable to copy IFSC");
                          }
                        }}
                        className="rounded-lg border border-black/10 bg-white p-1.5 text-[#171717]/70 transition hover:border-[#171717] hover:text-[#171717]"
                        aria-label="Copy IFSC Code"
                      >
                        <Copy size={13} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-[#171717] bg-[#171717] p-4 text-[#fafafa]">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D8CCFF]">
                    Escrow Balance
                  </p>
                  <p className="mt-1.5 font-anton text-2xl tracking-wide text-white">
                    ₹{money(Number(groupDetails.escrowBalance ?? groupDetails.totalAmount))}
                  </p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-black/10 bg-white p-5 transition hover:border-[#D8CCFF]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#171717]/50">
                  Monthly contribution
                </p>
                <p className="mt-3 font-anton text-3xl tracking-wide text-[#171717]">
                  ₹{money(groupDetails.monthlyContribution)}
                </p>
                <p className="mt-1 text-xs text-[#171717]/50">
                  Per member · every month
                </p>
              </div>

              <div className="rounded-2xl border border-[#171717] bg-[#171717] p-5 text-[#fafafa]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D8CCFF]">
                  Total group amount
                </p>
                <p className="mt-3 font-anton text-3xl tracking-wide text-white">
                  ₹{money(groupDetails.totalAmount)}
                </p>
                <p className="mt-1 text-xs text-white/60">
                  Current group wallet
                </p>
              </div>

              <div className="rounded-2xl border border-black/10 bg-white p-5 transition hover:border-[#D8CCFF]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#171717]/50">
                  Group members
                </p>
                <p className="mt-3 font-anton text-3xl tracking-wide text-[#171717]">
                  {groupDetails.groupmember.length}
                </p>
                <p className="mt-1 text-xs text-[#171717]/50">
                  Saving together
                </p>
              </div>
            </div>

            {/* Quick Actions Workspace */}
            <div className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
              <div className="mb-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]/45">
                  Group workspace
                </p>
                <h2 className="mt-1 font-anton text-2xl uppercase tracking-wide text-[#171717]">
                  What would you like to do?
                </h2>
                <p className="mt-1 text-xs text-[#171717]/60">
                  Make a contribution, coordinate with members or request funds.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setOpenContri(true)}
                  className="group flex min-h-29 flex-col items-start justify-between rounded-xl border border-black/10 bg-[#fafafa] p-4 text-left transition hover:-translate-y-0.5 hover:border-[#D8CCFF] hover:bg-white"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D8CCFF] text-[#171717]">
                    <Plus size={18} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-[#171717]">
                      Contribute
                    </span>
                    <span className="mt-0.5 block text-xs text-[#171717]/55">
                      Add this month’s savings
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => router.push(`/group/${groupCode}/message`)}
                  className="group flex min-h-29 flex-col items-start justify-between rounded-xl border border-black/10 bg-[#fafafa] p-4 text-left transition hover:-translate-y-0.5 hover:border-[#D8CCFF] hover:bg-white"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D8CCFF]/60 text-[#171717]">
                    <MessageCircle size={17} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-[#171717]">
                      Group chat
                    </span>
                    <span className="mt-0.5 block text-xs text-[#171717]/55">
                      Talk with your members
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setOpenRequest(true)}
                  className="group/btn relative isolate flex min-h-29 flex-col items-start justify-between overflow-hidden rounded-xl bg-[#171717] p-4 text-left text-[#fafafa] transition-all duration-500 ease-out hover:text-[#171717]"
                >
                  <span className="absolute inset-0 -z-10 translate-y-full bg-[#D8CCFF] transition-transform duration-500 ease-out group-hover/btn:translate-y-0" />
                  <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#D8CCFF] transition-colors duration-500 group-hover/btn:bg-[#171717] group-hover/btn:text-white">
                    <IndianRupee size={17} />
                  </span>
                  <span className="relative z-10">
                    <span className="block text-sm font-semibold">
                      Request Money
                    </span>
                    <span className="mt-0.5 block text-xs text-white/60 transition-colors duration-500 group-hover/btn:text-[#171717]/70">
                      Ask the group for support
                    </span>
                  </span>
                </button>
              </div>
            </div>

            {/* Financial Health Overview */}
            <div className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]/45">
                    Financial health
                  </p>
                  <h2 className="mt-1 font-anton text-2xl uppercase tracking-wide text-[#171717]">
                    Group Financial Overview
                  </h2>
                  <p className="mt-1 text-xs text-[#171717]/55">
                    Only confirmed payments are included in received and wallet
                    totals.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    router.push(`/group/${groupCode}/transactions`)
                  }
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-black/10 bg-[#fafafa] px-4 py-2.5 text-xs font-semibold text-[#171717] transition hover:border-[#171717] hover:bg-white sm:w-auto"
                >
                  View transactions <ArrowUpRight size={14} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                {[
                  {
                    label: "Contributions received",
                    value: `₹${money(financialSummary?.totalContributions ?? groupDetails.totalAmount)}`,
                    detail: `${financialSummary?.contributionCount ?? 0} successful payments`,
                  },
                  {
                    label: "Wallet balance",
                    value: `₹${money(financialSummary?.netFlow ?? groupDetails.totalAmount)}`,
                    detail: "Received less payouts and refunds",
                  },
                  {
                    label: "Total payouts",
                    value: `₹${money(financialSummary?.totalPayouts ?? 0)}`,
                    detail: "Successfully paid out",
                  },
                  {
                    label: "Total refunds",
                    value: `₹${money(financialSummary?.totalRefunds ?? 0)}`,
                    detail: "Successfully refunded",
                  },
                  {
                    label: "Pending contributions",
                    value: `₹${money(financialSummary?.pendingContributionAmount ?? 0)}`,
                    detail: `${financialSummary?.pendingContributionCount ?? 0} awaiting confirmation`,
                  },
                  {
                    label: "Money requests",
                    value: `${financialSummary?.totalRequests ?? groupRequests?.sentrequestDetails.length ?? 0}`,
                    detail: "Total requests created",
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="rounded-xl border border-black/8 bg-[#fafafa] p-4"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/45">
                      {card.label}
                    </p>
                    <p className="mt-2 font-anton text-2xl tracking-wide text-[#171717]">
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs text-[#171717]/50">
                      {card.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Members */}
            <div className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]/45">
                    The people behind the goal
                  </p>
                  <h2 className="mt-1 font-anton text-2xl uppercase tracking-wide text-[#171717]">
                    Group Members
                  </h2>
                </div>
                <span className="rounded-full bg-[#fafafa] px-3 py-1.5 text-[11px] font-semibold text-[#171717]/70 ring-1 ring-black/8">
                  {groupDetails.groupmember.length}{" "}
                  {groupDetails.groupmember.length === 1 ? "member" : "members"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {groupDetails.groupmember.map((member) => (
                  <div
                    key={member.id}
                    className="flex min-w-0 items-center gap-3 rounded-xl border border-black/8 bg-[#fafafa] p-3.5 transition hover:border-[#D8CCFF] hover:bg-white"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D8CCFF] font-anton text-base text-[#171717]">
                      {(member.user.userdetails.name || "M")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#171717]">
                        {member.user.userdetails.name}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-xs text-[#171717]/50">
                        {member.user.coustumerId}
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#171717]/70 ring-1 ring-black/8">
                      Member
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Right Activity Sidebar */}
          <aside className="min-w-0">
            <div className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6 xl:sticky xl:top-24">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]/45">
                    Stay in the loop
                  </p>
                  <h2 className="mt-1 font-anton text-2xl uppercase tracking-wide text-[#171717]">
                    Recent Activity
                  </h2>
                  <p className="mt-1 text-xs text-[#171717]/55">
                    Contributions and group requests
                  </p>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="mb-5 grid grid-cols-3 rounded-xl bg-[#fafafa] p-1 ring-1 ring-black/8">
                {(
                  [
                    { key: "ALL", label: "All" },
                    { key: "CONTRIBUTIONS", label: "Contri." },
                    { key: "REQUESTS", label: "Requests" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActivityFilter(tab.key)}
                    className={`rounded-lg px-2 py-2 text-[11px] font-semibold transition ${
                      activityFilter === tab.key
                        ? "bg-[#171717] text-[#fafafa]"
                        : "text-[#171717]/60 hover:text-[#171717]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activityFilter === "ALL" &&
                contributionDetails.length === 0 &&
                (!groupRequests?.sentrequestDetails ||
                  groupRequests.sentrequestDetails.length === 0) && (
                  <div className="rounded-xl border border-dashed border-black/15 bg-[#fafafa] px-5 py-10 text-center">
                    <p className="text-sm font-semibold text-[#171717]">
                      No activity yet
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#171717]/55">
                      Contributions and money requests will appear here.
                    </p>
                  </div>
                )}

              {activityFilter !== "REQUESTS" &&
                contributionDetails.length > 0 && (
                  <section>
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#171717]/50">
                        Contributions
                      </h3>
                      <span className="text-xs font-semibold text-[#171717]/50">
                        {contributionDetails.length}
                      </span>
                    </div>
                    <div className="divide-y divide-black/8 border-y border-black/8">
                      {contributionDetails.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="text-sm leading-5 text-[#171717]/75">
                              <span className="font-semibold text-[#171717]">
                                {item.user?.userdetails?.name ||
                                  "ShareWallet member"}
                              </span>{" "}
                              contributed
                            </p>
                            <p className="mt-0.5 text-xs text-[#171717]/45">
                              {item.month}
                            </p>
                          </div>
                          <p className="shrink-0 font-anton text-base tracking-wide text-[#171717]">
                            ₹{money(Number(item.amount))}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

              {activityFilter !== "CONTRIBUTIONS" &&
                (groupRequests?.sentrequestDetails?.length ?? 0) > 0 && (
                  <section className="mt-6">
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#171717]/50">
                        Money requests
                      </h3>
                      <span className="text-xs font-semibold text-[#171717]/50">
                        {groupRequests?.sentrequestDetails.length}
                      </span>
                    </div>
                    <div className="divide-y divide-black/8 border-y border-black/8">
                      {groupRequests?.sentrequestDetails.map((item) => (
                        <div key={item.id} className="py-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm leading-5 text-[#171717]/75">
                                <span className="font-semibold text-[#171717]">
                                  {item.user?.userdetails?.name ||
                                    "ShareWallet member"}
                                </span>{" "}
                                requested
                              </p>
                              <p className="mt-0.5 text-xs text-[#171717]/50">
                                {item.month} · {item.reason}
                              </p>
                            </div>
                            <p className="shrink-0 font-anton text-base tracking-wide text-[#171717]">
                              ₹{money(Number(item.amount))}
                            </p>
                          </div>

                          <span
                            className={`mt-2.5 inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest ${
                              item.status === "ACCEPTED"
                                ? "bg-[#171717] text-[#fafafa]"
                                : item.status === "REJECTED"
                                ? "bg-red-50 text-red-600 ring-1 ring-red-200"
                                : "bg-[#D8CCFF]/60 text-[#171717]"
                            }`}
                          >
                            {item.status}
                          </span>

                          {item.status === "ACCEPTED" &&
                            item.user.id === groupRequests?.currentUserId && (
                              <div className="mt-2.5">
                                {(item.repaidAmount ?? 0) > 0 && (
                                  <p className="text-xs font-medium text-[#171717]/75">
                                    Repaid ₹{money(item.repaidAmount ?? 0)} of ₹
                                    {money(Number(item.amount))}
                                  </p>
                                )}
                                {(item.pendingRepaymentAmount ?? 0) > 0 && (
                                  <p className="mt-1 text-xs text-[#171717]/55">
                                    ₹{money(item.pendingRepaymentAmount ?? 0)}{" "}
                                    repayment awaiting confirmation
                                  </p>
                                )}
                                {(item.outstandingAmount ?? 0) > 0 &&
                                  (item.pendingRepaymentAmount ?? 0) === 0 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        router.push(
                                          `/group/${groupCode}/repay/${item.id}`
                                        )
                                      }
                                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#171717] px-4 py-2 text-xs font-semibold text-[#fafafa] transition hover:bg-[#171717]/85"
                                    >
                                      {(item.repaidAmount ?? 0) > 0
                                        ? "Repay Remaining"
                                        : "Repay Now"}
                                      <ArrowUpRight size={13} />
                                    </button>
                                  )}
                                {(item.outstandingAmount ?? 0) === 0 &&
                                  (item.pendingRepaymentAmount ?? 0) === 0 && (
                                    <span className="mt-3 inline-flex rounded-full bg-[#D8CCFF] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#171717]">
                                      Fully Repaid
                                    </span>
                                  )}
                              </div>
                            )}

                          {item.status === "PENDING" &&
                            item.approvals?.[0]?.status === "PENDING" && (
                              <div className="mt-3 flex gap-2">
                                <button
                                  type="button"
                                  disabled={updateRequestMutation.isPending}
                                  onClick={() => {
                                    setProcessingRequest({
                                      id: item.id,
                                      status: "ACCEPTED",
                                    });
                                    updateRequestMutation.mutate({
                                      groupCode,
                                      requestId: item.id,
                                      status: "ACCEPTED",
                                    });
                                  }}
                                  className="rounded-xl bg-[#171717] px-3.5 py-2 text-xs font-semibold text-[#fafafa] transition hover:bg-[#171717]/85 disabled:opacity-50"
                                >
                                  {processingRequest?.id === item.id &&
                                  processingRequest.status === "ACCEPTED"
                                    ? "Processing..."
                                    : "Approve"}
                                </button>
                                <button
                                  type="button"
                                  disabled={updateRequestMutation.isPending}
                                  onClick={() => {
                                    setProcessingRequest({
                                      id: item.id,
                                      status: "REJECTED",
                                    });
                                    updateRequestMutation.mutate({
                                      groupCode,
                                      requestId: item.id,
                                      status: "REJECTED",
                                    });
                                  }}
                                  className="rounded-xl border border-black/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#171717] transition hover:bg-[#fafafa] disabled:opacity-50"
                                >
                                  {processingRequest?.id === item.id &&
                                  processingRequest.status === "REJECTED"
                                    ? "Processing..."
                                    : "Reject"}
                                </button>
                              </div>
                            )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}
            </div>
          </aside>
        </div>
      </main>

      {/* Contribution Modal */}
      {openContri &&
        portalMounted &&
        createPortal(
          <div className="fixed inset-0 z-100 grid place-items-center overflow-hidden bg-black/70 p-4 backdrop-blur-xs">
            <div className="relative z-10 max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-black/10 bg-white p-6 text-[#171717] shadow-2xl sm:p-7">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]/45">
                    ShareWallet
                  </p>
                  <h2 className="mt-1 font-anton text-2xl uppercase tracking-wide text-[#171717]">
                    Monthly Contribution
                  </h2>
                  <p className="mt-1 text-xs text-[#171717]/60">
                    Confirm your contribution details for this month.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenContri(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-[#171717]/60 transition hover:border-[#171717] hover:text-[#171717]"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleContribution} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#171717]/70">
                    Contribution Amount
                  </label>
                  <div className="w-full rounded-xl border border-black/10 bg-[#fafafa] px-4 py-3 font-anton text-xl tracking-wide text-[#171717]">
                    ₹ {money(groupDetails.monthlyContribution)}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#171717]/70">
                    Month
                  </label>
                  <input
                    type="month"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="w-full rounded-xl border border-black/10 bg-[#fafafa] px-4 py-3 text-sm text-[#171717] outline-none transition focus:border-[#171717] focus:bg-white"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setOpenContri(false)}
                    className="flex-1 rounded-xl border border-black/15 bg-white px-4 py-3 text-sm font-semibold text-[#171717] transition hover:bg-[#fafafa]"
                  >
                    Close
                  </button>
                  <button
                    disabled={mutation.isPending}
                    type="submit"
                    className="flex-1 rounded-xl bg-[#171717] px-4 py-3 text-sm font-semibold text-[#fafafa] transition hover:bg-[#171717]/85 disabled:opacity-40"
                  >
                    {mutation.isPending ? "Contributing..." : "Contribute"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Request Money Modal */}
      {openRequest &&
        portalMounted &&
        createPortal(
          <div className="fixed inset-0 z-100 grid place-items-center overflow-hidden bg-black/70 p-4 backdrop-blur-xs">
            <div className="relative z-10 max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-black/10 bg-white p-6 text-[#171717] shadow-2xl sm:p-7">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]/45">
                    ShareWallet
                  </p>
                  <h2 className="mt-1 font-anton text-2xl uppercase tracking-wide text-[#171717]">
                    Send Request
                  </h2>
                  <p className="mt-1 text-xs text-[#171717]/60">
                    Enter your withdrawal amount and reason in detail.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenRequest(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-[#171717]/60 transition hover:border-[#171717] hover:text-[#171717]"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSendRequest} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#171717]/70">
                    Withdraw Amount (₹)
                  </label>
                  <input
                    placeholder="Enter the amount"
                    type="number"
                    min={1}
                    max={availableGroupBalance}
                    step={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    aria-invalid={requestExceedsBalance}
                    className={`w-full rounded-xl border bg-[#fafafa] px-4 py-3 text-sm text-[#171717] outline-none transition focus:bg-white ${
                      requestExceedsBalance
                        ? "border-red-500 focus:border-red-500"
                        : "border-black/10 focus:border-[#171717]"
                    }`}
                  />
                  <p className="mt-1.5 text-xs text-[#171717]/50">
                    Available group balance: ₹{money(availableGroupBalance)}
                  </p>
                  {requestExceedsBalance && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      Amount exceeds available balance. Max: ₹
                      {money(availableGroupBalance)}.
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#171717]/70">
                    Month
                  </label>
                  <input
                    type="month"
                    readOnly
                    defaultValue={currentMonth}
                    onChange={(e) => setMonth(e.target.value)}
                    className="w-full rounded-xl border border-black/10 bg-[#fafafa] px-4 py-3 text-sm text-[#171717]/70 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#171717]/70">
                    Reason
                  </label>
                  <input
                    type="text"
                    placeholder="Enter reason"
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full rounded-xl border border-black/10 bg-[#fafafa] px-4 py-3 text-sm text-[#171717] outline-none transition placeholder:text-[#171717]/40 focus:border-[#171717] focus:bg-white"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setOpenRequest(false)}
                    className="flex-1 rounded-xl border border-black/15 bg-white px-4 py-3 text-sm font-semibold text-[#171717] transition hover:bg-[#fafafa]"
                  >
                    Close
                  </button>
                  <button
                    disabled={
                      requestMutation.isPending ||
                      requestExceedsBalance ||
                      isGroupDetailsPending
                    }
                    type="submit"
                    className="flex-1 rounded-xl bg-[#171717] px-4 py-3 text-sm font-semibold text-[#fafafa] transition hover:bg-[#171717]/85 disabled:opacity-40"
                  >
                    {requestMutation.isPending ? "Sending..." : "Send Request"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}