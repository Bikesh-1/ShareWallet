"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import LoginNavbar from "@/components/loginNavbar";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

declare global {
  interface Window {
    Cashfree?: (config: { mode: "sandbox" | "production" }) => {
      checkout: (config: {
        paymentSessionId: string;
        redirectTarget: "_self" | "_blank" | "_modal";
      }) => Promise<void>;
    };
  }
}

type Repayment = {
  id: string;
  amount: number;
  status: string;
  provider?: string | null;
  providerReference?: string | null;
  createdAt: string;
};

export default function RepayLoanPage() {
  const { groupCode, requestId } = useParams<{
    groupCode: string;
    requestId: string;
  }>();
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [paying, setPaying] = useState(false);
  const [cashfreeReady, setCashfreeReady] = useState(false);

  const { data, isPending: loading, refetch } = useQuery<{
    originalAmount: number;
    repaidAmount: number;
    pendingAmount: number;
    outstandingAmount: number;
    repayments: Repayment[];
    walletBalance: number;
  }>({
    queryKey: ["loan-repayment", groupCode, requestId],
    queryFn: async () => {
      const res = await fetch(
        `/api/group/${encodeURIComponent(groupCode)}/sendRequest/${encodeURIComponent(requestId)}/repay`,
        { cache: "no-store" }
      );
      const result = await res.json();
      if (!res.ok)
        throw new Error(result.error || "Unable to load repayment details.");
      return result;
    },
    enabled: !!groupCode && !!requestId,
    staleTime: 2_000,
    refetchInterval: (query) =>
      (query.state.data?.pendingAmount || 0) > 0 ? 5_000 : false,
    refetchIntervalInBackground: false,
  });

  const load = async () => {
    await refetch();
  };

  useEffect(() => {
    if (data && !amount) setAmount(String(data.outstandingAmount || ""));
  }, [data?.outstandingAmount]);

  useEffect(() => {
    const scriptId = "cashfree-checkout-sdk";
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    const markReady = () => {
      if (window.Cashfree) setCashfreeReady(true);
    };
    if (window.Cashfree) {
      markReady();
      return;
    }
    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", markReady);
    return () => script?.removeEventListener("load", markReady);
  }, []);

  async function refreshPending() {
    const pending = data?.repayments.find(
      (item) => item.status === "PENDING" && item.providerReference
    );
    if (!pending?.providerReference)
      return toast.error("No pending Cashfree order was found.");
    try {
      const res = await fetch(
        `/api/payment/status?order_id=${encodeURIComponent(pending.providerReference)}`,
        { cache: "no-store" }
      );
      const result = await res.json();
      if (!res.ok)
        throw new Error(result.error || "Unable to verify payment.");
      if (result.status === "SUCCESS") toast.success("Repayment confirmed.");
      else if (result.status === "FAILED")
        toast.error("Payment failed. You can try again.");
      else toast.message("Cashfree is still processing this payment.");
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to verify payment."
      );
    }
  }

  async function repay(method: "wallet" | "cashfree") {
    const value = Number(amount);
    if (!Number.isSafeInteger(value) || value <= 0)
      return toast.error("Enter a valid repayment amount.");
    if (!data || value > data.outstandingAmount)
      return toast.error("Amount cannot exceed the outstanding loan.");
    if (method === "wallet" && value > data.walletBalance)
      return toast.error("Insufficient ShareWallet balance.");
    if (method === "cashfree" && (!window.Cashfree || !cashfreeReady))
      return toast.error(
        "Cashfree checkout is still loading. Please try again."
      );
    try {
      setPaying(true);
      const res = await fetch(
        `/api/group/${groupCode}/sendRequest/${requestId}/repay`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ method, amount: value }),
        }
      );
      const result = await res.json();
      if (!res.ok)
        throw new Error(result.error || "Unable to process repayment.");
      if (method === "wallet") {
        toast.success(result.message || "Repayment successful.");
        await load();
        return;
      }
      const cashfree = window.Cashfree!({
        mode:
          process.env.NEXT_PUBLIC_CASHFREE_ENV === "production"
            ? "production"
            : "sandbox",
      });
      await cashfree.checkout({
        paymentSessionId: result.paymentSessionId,
        redirectTarget: "_modal",
      });
      toast.message("Checking Cashfree payment status...");
      const statusResponse = await fetch(
        `/api/payment/status?order_id=${encodeURIComponent(result.orderId)}`,
        { cache: "no-store" }
      );
      const statusData = await statusResponse.json();
      if (statusResponse.ok && statusData.status === "SUCCESS")
        toast.success("Cashfree repayment received.");
      else if (statusData.status === "FAILED")
        toast.error("Payment failed. You can try again.");
      else toast.message("Payment is still processing. Refresh in a moment.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Repayment failed.");
    } finally {
      setPaying(false);
    }
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#fafafa] text-[#171717]">
      <div className="relative z-20">
        <LoginNavbar />
      </div>

      <main className="relative z-10 mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6 lg:pt-9">
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-[#171717] transition hover:border-[#171717]"
        >
          <ArrowLeft size={14} /> Back
        </button>

        <section className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-4 border-b border-black/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#171717]/45">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D8CCFF]" />
                ShareWallet <span className="text-[#171717]/30">/</span> Loan
                Repayment
              </div>
              <h1 className="font-anton text-3xl uppercase leading-none tracking-wide text-[#171717] sm:text-4xl">
                Repay Emergency Fund
              </h1>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#D8CCFF] text-[#171717]">
              <Wallet size={22} />
            </div>
          </div>

          {loading ? (
            <div className="grid gap-3 py-8 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-2xl bg-black/5"
                />
              ))}
            </div>
          ) : (
            data && (
              <>
                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-black/8 bg-[#fafafa] p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/45">
                      Original payout
                    </p>
                    <p className="mt-2 font-anton text-2xl tracking-wide text-[#171717]">
                      ₹{data.originalAmount.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-black/8 bg-[#fafafa] p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/45">
                      Already repaid
                    </p>
                    <p className="mt-2 font-anton text-2xl tracking-wide text-[#171717]">
                      ₹{data.repaidAmount.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-black/8 bg-[#fafafa] p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]/45">
                      Pending payment
                    </p>
                    <p className="mt-2 font-anton text-2xl tracking-wide text-[#171717]">
                      ₹{data.pendingAmount.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#171717] bg-[#171717] p-4 text-[#fafafa]">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D8CCFF]">
                      Outstanding
                    </p>
                    <p className="mt-2 font-anton text-2xl tracking-wide text-white">
                      ₹{data.outstandingAmount.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                {data.outstandingAmount > 0 ? (
                  <>
                    <div className="mt-7">
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-[#171717]/60">
                        Repayment amount (₹)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={data.outstandingAmount}
                        step="1"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full rounded-xl border border-black/10 bg-[#fafafa] px-4 py-3 font-anton text-xl tracking-wide text-[#171717] outline-none transition focus:border-[#171717] focus:bg-white"
                      />
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#171717]/55">
                        <span>
                          Wallet balance:{" "}
                          <span className="font-semibold text-[#171717]">
                            ₹{data.walletBalance.toLocaleString("en-IN")}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setAmount(String(data.outstandingAmount))
                          }
                          className="font-semibold text-[#171717] underline decoration-[#D8CCFF] decoration-2 underline-offset-4 transition hover:opacity-70"
                        >
                          Pay full outstanding amount
                        </button>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => repay("wallet")}
                        disabled={paying || Number(amount) > data.walletBalance}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 py-3.5 text-sm font-semibold text-[#fafafa] transition hover:bg-[#171717]/85 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Wallet size={17} />
                        {paying ? "Processing..." : "Pay from wallet"}
                      </button>

                      <button
                        type="button"
                        onClick={() => repay("cashfree")}
                        disabled={paying || !cashfreeReady}
                        className="flex items-center justify-center gap-2 rounded-xl border border-black/15 bg-white px-5 py-3.5 text-sm font-semibold text-[#171717] transition hover:border-[#171717] hover:bg-[#fafafa] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {paying ? (
                          <Loader2 size={17} className="animate-spin" />
                        ) : (
                          <CreditCard size={17} />
                        )}
                        Pay with UPI / Cashfree
                      </button>
                    </div>

                    <p className="mt-4 text-xs leading-5 text-[#171717]/50">
                      Wallet repayments are transferred back to the group
                      balance immediately. UPI/Cashfree repayments update the
                      group balance only after Cashfree confirms successful
                      payment.
                    </p>
                  </>
                ) : data.pendingAmount > 0 ? (
                  <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-[#D8CCFF] bg-[#D8CCFF]/30 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3 text-sm font-semibold text-[#171717]">
                      <Clock3 size={18} className="shrink-0" />
                      <span>
                        A repayment of ₹
                        {data.pendingAmount.toLocaleString("en-IN")} is awaiting
                        Cashfree confirmation.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={refreshPending}
                      className="shrink-0 rounded-xl bg-[#171717] px-4 py-2 text-xs font-semibold text-[#fafafa] transition hover:bg-[#171717]/85"
                    >
                      Check status
                    </button>
                  </div>
                ) : (
                  <div className="mt-7 flex items-center gap-3 rounded-2xl bg-[#171717] p-5 text-sm font-semibold text-[#fafafa]">
                    <CheckCircle2
                      size={18}
                      className="shrink-0 text-[#D8CCFF]"
                    />
                    This loan has been fully repaid. Thank you.
                  </div>
                )}
              </>
            )
          )}
        </section>

        {data?.repayments?.length ? (
          <section className="mt-6 rounded-2xl border border-black/10 bg-white p-6 sm:p-7">
            <div className="mb-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#171717]/45">
                Activity log
              </p>
              <h2 className="mt-1 font-anton text-2xl uppercase tracking-wide text-[#171717]">
                Repayment History
              </h2>
            </div>

            <div className="divide-y divide-black/8 border-y border-black/8">
              {data.repayments.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div>
                    <p className="font-anton text-lg tracking-wide text-[#171717]">
                      ₹{item.amount.toLocaleString("en-IN")}
                    </p>
                    <p className="mt-0.5 text-xs text-[#171717]/50">
                      {item.provider === "CASHFREE"
                        ? "UPI / Cashfree"
                        : "ShareWallet Wallet"}{" "}
                      · {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                      item.status === "SUCCESS"
                        ? "bg-[#171717] text-[#fafafa]"
                        : item.status === "FAILED"
                        ? "bg-red-50 text-red-600 ring-1 ring-red-200"
                        : "bg-[#D8CCFF]/60 text-[#171717]"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}