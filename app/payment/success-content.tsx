"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import LoginNavbar from "@/components/loginNavbar";
import {
  CheckCircle2,
  Clock3,
  Loader2,
  XCircle,
  ArrowUpRight,
} from "lucide-react";

type PaymentState = "checking" | "success" | "pending" | "failed";

export default function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const [status, setStatus] = useState<PaymentState>("checking");

  useEffect(() => {
    if (!orderId) {
      setStatus("failed");
      return;
    }

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 8;

    const checkStatus = async () => {
      try {
        const response = await fetch(
          `/api/payment/status?order_id=${encodeURIComponent(orderId)}`,
          { cache: "no-store" }
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to verify payment");
        }
        if (cancelled) return;

        if (data.status === "SUCCESS") {
          setStatus("success");
          return;
        }

        if (data.status === "FAILED" || data.status === "USER_DROPPED") {
          setStatus("failed");
          return;
        }

        attempts += 1;
        if (attempts >= maxAttempts) {
          setStatus("pending");
          return;
        }

        window.setTimeout(checkStatus, 2500);
      } catch {
        if (!cancelled) setStatus("pending");
      }
    };

    void checkStatus();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const config = {
    checking: {
      badge: "Verifying",
      title: "Verifying your payment",
      description: "Please wait while we confirm this transaction with Cashfree.",
      icon: Loader2,
      iconClass: "animate-spin text-[#171717]",
      iconWrap: "bg-[#D8CCFF]",
      badgeClass: "bg-[#D8CCFF]/60 text-[#171717]",
    },
    success: {
      badge: "Confirmed",
      title: "Payment successful!",
      description: "Your payment has been confirmed and your group balance is updated.",
      icon: CheckCircle2,
      iconClass: "text-[#D8CCFF]",
      iconWrap: "bg-[#171717]",
      badgeClass: "bg-[#171717] text-[#fafafa]",
    },
    pending: {
      badge: "Pending",
      title: "Payment confirmation pending",
      description:
        "Payment is still being confirmed. Please refresh in a moment or check your dashboard.",
      icon: Clock3,
      iconClass: "text-[#171717]",
      iconWrap: "bg-[#D8CCFF]/60",
      badgeClass: "bg-[#D8CCFF]/60 text-[#171717]",
    },
    failed: {
      badge: "Failed",
      title: "Payment failed or cancelled",
      description:
        "No worries—if any amount was deducted, it will be refunded automatically.",
      icon: XCircle,
      iconClass: "text-red-600",
      iconWrap: "bg-red-50 ring-1 ring-red-200",
      badgeClass: "bg-red-50 text-red-600 ring-1 ring-red-200",
    },
  }[status];

  const Icon = config.icon;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#fafafa] text-[#171717]">
      <div className="relative z-20">
        <LoginNavbar />
      </div>

      <main className="relative z-10 flex min-h-[calc(100dvh-80px)] items-center justify-center px-4 py-12">
        <section className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-7 text-center sm:p-9">
          <div className="mb-5 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#171717]/45">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D8CCFF]" />
            ShareWallet <span className="text-[#171717]/30">/</span> Payment
          </div>

          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${config.iconWrap}`}
          >
            <Icon size={28} className={config.iconClass} />
          </div>

          <span
            className={`mt-5 inline-flex rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${config.badgeClass}`}
          >
            {config.badge}
          </span>

          <h1 className="mt-4 font-anton text-3xl uppercase leading-tight tracking-wide text-[#171717]">
            {config.title}
          </h1>

          <p className="mt-2.5 text-sm leading-6 text-[#171717]/60">
            {config.description}
          </p>

          {orderId && (
            <div className="mt-6 rounded-xl border border-black/8 bg-[#fafafa] px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#171717]/45">
                Order ID
              </p>
              <p className="mt-1 break-all font-mono text-xs font-semibold text-[#171717]">
                {orderId}
              </p>
            </div>
          )}

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
            {status === "pending" && (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex flex-1 items-center justify-center rounded-xl border border-black/15 bg-white px-4 py-3 text-xs font-semibold text-[#171717] transition hover:bg-[#fafafa]"
              >
                Refresh Status
              </button>
            )}
            <Link
              href="/dashboard"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#171717] px-5 py-3 text-xs font-semibold text-[#fafafa] transition hover:bg-[#171717]/85"
            >
              Go to dashboard
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}