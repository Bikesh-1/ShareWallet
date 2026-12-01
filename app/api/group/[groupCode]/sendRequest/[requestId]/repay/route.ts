import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createCashfreeOrder } from "@/lib/cashfree/payment";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function GET(_: Request, { params }: { params: Promise<{ groupCode: string; requestId: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { groupCode, requestId } = await params;
    const user = await prisma.user.findUnique({ where: { email: session.user.email }, select: { id: true, walletBalance: true } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    const request = await prisma.sentrequest.findFirst({ where: { id: requestId, userId: user.id, group: { groupCode } } });
    if (!request) return NextResponse.json({ error: "Loan not found for this group." }, { status: 404 });
    const [payout, repayments] = await Promise.all([
      prisma.transaction.findFirst({ where: { requestId, type: "PAYOUT", status: "SUCCESS", receiverId: user.id, group: { groupCode } } }),
      prisma.transaction.findMany({ where: { requestId, type: "LOAN_REPAYMENT" }, orderBy: { createdAt: "desc" } }),
    ]);
    if (!payout || request.status !== "ACCEPTED") return NextResponse.json({ error: "The emergency-fund payout is not ready for repayment." }, { status: 409 });
    const repaid = repayments.filter((item) => item.status === "SUCCESS").reduce((sum, item) => sum + item.amount, 0);
    const pendingAmount = repayments.filter((item) => item.status === "PENDING").reduce((sum, item) => sum + item.amount, 0);
    const originalAmount = payout?.amount ?? 0;
    return NextResponse.json({ request, originalAmount, repaidAmount: repaid, pendingAmount, outstandingAmount: Math.max(0, originalAmount - repaid - pendingAmount), walletBalance: user.walletBalance, repayments });
  } catch (error) {
    console.error("GET LOAN REPAYMENTS:", error);
    return NextResponse.json({ error: "Unable to fetch repayment details." }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ groupCode: string; requestId: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { groupCode, requestId } = await params;
    const bodySchema = z.object({
      method: z.enum(["wallet", "cashfree"]),
      amount: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    });
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    }
    const parsedBody = bodySchema.safeParse(body);
    if (!parsedBody.success) {
      return NextResponse.json({ error: "Choose wallet or Cashfree and provide a positive whole-number repayment amount." }, { status: 400 });
    }
    const { method, amount } = parsedBody.data;

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { userdetails: true },
    });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const request = await prisma.sentrequest.findFirst({
      where: { id: requestId, userId: user.id, group: { groupCode } },
      include: { group: { select: { id: true, groupCode: true } } },
    });
    if (!request || request.status !== "ACCEPTED") return NextResponse.json({ error: "Only an approved emergency-fund payout can be repaid." }, { status: 404 });

    if (method === "wallet") {
      const result = await prisma.$transaction(async (tx) => {
        const payout = await tx.transaction.findFirst({ where: { requestId, groupId: request.groupId, receiverId: user.id, type: "PAYOUT", status: "SUCCESS" } });
        if (!payout) throw new Error("The original loan payout was not found.");
        const repayments = await tx.transaction.aggregate({ where: { requestId, type: "LOAN_REPAYMENT", status: { in: ["SUCCESS", "PENDING"] } }, _sum: { amount: true } });
        const outstanding = payout.amount - (repayments._sum.amount || 0);
        if (amount > outstanding) throw new Error(`Repayment exceeds the outstanding balance of ₹${Math.max(0, outstanding)}.`);
        const debited = await tx.user.updateMany({ where: { id: user.id, walletBalance: { gte: amount } }, data: { walletBalance: { decrement: amount } } });
        if (debited.count !== 1) throw new Error("Insufficient ShareWallet balance.");
        await tx.group.update({ where: { id: request.groupId }, data: { totalAmount: { increment: amount } } });
        const repaymentReference = `WALLET_REPAYMENT_${crypto.randomUUID()}`;
        const transaction = await tx.transaction.create({
          data: { groupId: request.groupId, senderId: user.id, amount, type: "LOAN_REPAYMENT", status: "SUCCESS", requestId, provider: "SHAREWALLET", providerReference: repaymentReference, payoutKey: repaymentReference },
        });
        await tx.notification.create({
          data: { userId: user.id, groupId: request.groupId, requestId, type: "PAYMENT_SUCCESS", title: "Loan repayment received", message: `Your ShareWallet repayment of ₹${amount} has been returned to the group.` },
        });
        return transaction;
      }, { isolationLevel: "Serializable" });
      return NextResponse.json({ success: true, message: "Wallet repayment received.", transaction: result }, { status: 201 });
    }

    const phone = user.userdetails?.mobileNumber?.replace(/\D/g, "") || "";
    if (!/^\d{10}$/.test(phone)) return NextResponse.json({ error: "Add a valid 10-digit mobile number to your profile before paying." }, { status: 400 });

    const transaction = await prisma.$transaction(async (tx) => {
      const existingPending = await tx.transaction.findFirst({
        where: { requestId, type: "LOAN_REPAYMENT", status: "PENDING", provider: "CASHFREE" },
      });
      if (existingPending) throw new Error("A Cashfree repayment is already pending. Complete or wait for that payment before creating another.");
      const payout = await tx.transaction.findFirst({
        where: { requestId, groupId: request.groupId, receiverId: user.id, type: "PAYOUT", status: "SUCCESS" },
      });
      if (!payout) throw new Error("Original loan payout not found.");
      const totals = await tx.transaction.aggregate({
        where: { requestId, type: "LOAN_REPAYMENT", status: { in: ["SUCCESS", "PENDING"] } },
        _sum: { amount: true },
      });
      const outstanding = payout.amount - (totals._sum.amount || 0);
      if (amount > outstanding) throw new Error(`Repayment exceeds the available outstanding balance of ₹${Math.max(0, outstanding)}.`);
      return tx.transaction.create({
        data: {
          groupId: request.groupId, senderId: user.id, amount, type: "LOAN_REPAYMENT", status: "PENDING",
          requestId, provider: "CASHFREE", payoutKey: `CASHFREE_REPAYMENT_${crypto.randomUUID()}`,
        },
      });
    }, { isolationLevel: "Serializable" });
    const orderId = `SW_REPAYMENT_${transaction.id}`;
    try {
      const order = await createCashfreeOrder({ orderId, amount, customerId: user.id, customerPhone: phone });
      await prisma.transaction.update({ where: { id: transaction.id }, data: { providerReference: orderId } });
      return NextResponse.json({ success: true, orderId, paymentSessionId: order.payment_session_id, transactionId: transaction.id });
    } catch (error) {
      await prisma.transaction.updateMany({ where: { id: transaction.id, status: "PENDING" }, data: { status: "FAILED" } });
      throw error;
    }
  } catch (error) {
    console.error("CREATE LOAN REPAYMENT:", error);
    const message = error instanceof Error ? error.message : "Unable to process repayment.";
    const status = /already pending/i.test(message) ? 409 : /Insufficient|exceeds|not found|approved|outstanding/i.test(message) ? 400 : 500;
    return NextResponse.json({ error: status === 500 ? "Unable to process repayment." : message }, { status });
  }
}
