import prisma from "@/lib/prisma";

export async function refundContribution(
  contributionId: string
) {
  const contribution =
    await prisma.contribution.findUnique({
      where: {
        id: contributionId,
      },
    });

  if (!contribution) {
    throw new Error("Contribution not found");
  }

  if (contribution.status !== "PAID") {
    throw new Error(
      "Only paid contributions can be refunded"
    );
  }

  // One refund per contribution, enforced by the unique `payoutKey` column.
  const payoutKey = `REFUND_${contribution.id}`;

  const existingRefund =
    await prisma.transaction.findFirst({
      where: {
        type: "REFUND",
        status: { in: ["PENDING", "SUCCESS"] },
        OR: [
          { payoutKey },
          // Rows created before payoutKey was set on refunds.
          {
            payoutKey: null,
            groupId: contribution.groupId,
            receiverId: contribution.userId,
            requestId: contribution.requestId,
            amount: contribution.amount,
          },
        ],
      },
    });

  const alreadyInitiated = (transactionId?: string) => ({
    success: false,
    message: "Refund already initiated",
    transactionId,
  });

  if (existingRefund) {
    return alreadyInitiated(existingRefund.id);
  }

  let transactionId: string;
  try {
    const created = await prisma.transaction.create({
      data: {
        groupId: contribution.groupId,
        receiverId: contribution.userId,
        amount: contribution.amount,
        type: "REFUND",
        status: "PENDING",
        requestId: contribution.requestId,
        provider: "CASHFREE",
        payoutKey,
      },
    });
    transactionId = created.id;
  } catch (error) {
    if (!(typeof error === "object" && error !== null && "code" in error && error.code === "P2002")) {
      throw error;
    }
    // A row with this key exists: reopen it only if the earlier refund failed.
    const reopened = await prisma.transaction.updateMany({
      where: { payoutKey, status: "FAILED" },
      data: { status: "PENDING" },
    });
    const current = await prisma.transaction.findUnique({ where: { payoutKey } });
    if (reopened.count !== 1 || !current) {
      return alreadyInitiated(current?.id);
    }
    transactionId = current.id;
  }

  return {
    success: true,
    transactionId,
    amount: contribution.amount,
  };
}
