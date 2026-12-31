import { authOptions } from "@/lib/auth";
import { createGroupVirtualAccount } from "@/lib/cashfree/virtualAccount";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ draftCode: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { draftCode } = await params;
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await req.json();
    const groupName = typeof body.groupName === "string" ? body.groupName.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const monthlyContribution = Number(body.monthlyContribution);
    const dueDate = typeof body.dueDate === "string" ? body.dueDate : "";
    const repaymentDueDate = typeof body.repaymentDueDate === "string" ? body.repaymentDueDate : null;
    const repaymentTerms = typeof body.repaymentTerms === "string" ? body.repaymentTerms.trim() : "";
    const interestFree = body.interestFree !== false;

    if (groupName.length < 2 || groupName.length > 60) {
      return NextResponse.json(
        { error: "Group name must be between 2 and 60 characters." },
        { status: 400 }
      );
    }

    if (!description || description.length > 500) {
      return NextResponse.json(
        { error: "Add a group description (maximum 500 characters)." },
        { status: 400 }
      );
    }

    if (!Number.isSafeInteger(monthlyContribution) || monthlyContribution < 0) {
      return NextResponse.json(
        { error: "Monthly contribution must be a non-negative whole number." },
        { status: 400 }
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      return NextResponse.json(
        { error: "Choose a valid monthly due date." },
        { status: 400 }
      );
    }

    if (repaymentDueDate && !/^\d{4}-\d{2}-\d{2}$/.test(repaymentDueDate)) {
      return NextResponse.json(
        { error: "Choose a valid repayment due date." },
        { status: 400 }
      );
    }

    const draft = await prisma.groupDraft.findUnique({
      where: { draftCode },
      include: {
        members: {
          select: {
            userId: true,
          },
        },
      },
    });

    if (!draft) {
      return NextResponse.json({ error: "Discussion not found." }, { status: 404 });
    }

    if (draft.creatorId !== user.id) {
      return NextResponse.json(
        { error: "Only the discussion creator can finalize group details." },
        { status: 403 }
      );
    }

    if (draft.isFinalized) {
      return NextResponse.json(
        { error: "This discussion has already been finalized." },
        { status: 409 }
      );
    }

    const groupCode =
      "SWG" + crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();

    const createdGroup = await prisma.$transaction(
      async (tx) => {
        const claimed = await tx.groupDraft.updateMany({
          where: {
            id: draft.id,
            creatorId: user.id,
            isFinalized: false,
          },
          data: {
            isFinalized: true,
          },
        });

        if (claimed.count !== 1) {
          throw new Error("This discussion has already been finalized.");
        }

        return tx.group.create({
          data: {
            groupName,
            groupCode,
            description,
            monthlyContribution,
            dueDate,
            repaymentDueDate,
            repaymentTerms: repaymentTerms || null,
            interestFree,
            totalAmount: 0,
            createdBy: { connect: { id: user.id } },
            groupmember: {
              create: [
                { userId: user.id },
                ...draft.members
                  .filter((member) => member.userId !== user.id)
                  .map((member) => ({ userId: member.userId })),
              ],
            },
          },
        });
      },
      { isolationLevel: "Serializable" }
    );

    let finalGroup = createdGroup;
    try {
      const van = await createGroupVirtualAccount({
        groupCode: createdGroup.groupCode,
        groupName: createdGroup.groupName,
        adminEmail: session.user.email ?? undefined,
      });

      finalGroup = await prisma.group.update({
        where: { id: createdGroup.id },
        data: {
          virtualAccountId: van.virtualAccountId,
          virtualAccountNumber: van.virtualAccountNumber,
          virtualIfsc: van.virtualIfsc,
          virtualUpiId: van.virtualUpiId,
          escrowStatus: van.status,
          escrowCreatedAt: new Date(),
        },
      });
    } catch (err) {
      console.error("Failed to create group VAN:", err);
      finalGroup = await prisma.group.update({
        where: { id: createdGroup.id },
        data: { escrowStatus: "FAILED" },
      });
    }

    return NextResponse.json(
      { group: finalGroup, message: "Group created successfully." },
      { status: 201 }
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "This discussion has already been finalized."
    ) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Unable to create group." },
      { status: 500 }
    );
  }
}