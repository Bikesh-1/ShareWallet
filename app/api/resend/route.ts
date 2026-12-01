import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rateLimit";
import { v4 as uuid } from "uuid";
import { sendVerificationEmail } from "@/lib/sendEmail";

export async function POST(req: Request) {
    try {
        if (await isRateLimited("resend-ip", clientIp(req.headers), 10, 60 * 60)) return tooManyRequests();

        const body = await req.json().catch(() => null);
        const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

        if (!email) {
            return NextResponse.json(
                { message: "Email is required." },
                { status: 400 }
            );
        }

        // Same answer whether or not the account exists or is already verified.
        const genericResponse = {
            message: "If this account still needs verification, an email has been sent.",
        };
        if (await isRateLimited("resend-email", email, 3, 60 * 60)) {
            return NextResponse.json(genericResponse);
        }

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user || user.isVerfied) {
            return NextResponse.json(genericResponse);
        }

        // Delete old verification tokens
        await prisma.verificationToken.deleteMany({
            where: {
                userId: user.id,
            },
        });

        // Create new token
        const token = uuid();

        const expiresAt = new Date(
            Date.now() + 1000 * 60 * 60
        );

        await prisma.verificationToken.create({
            data: {
                token,
                userId: user.id,
                expiresAt,
            },
        });

        const verifyUrl =`${process.env.NEXT_PUBLIC_APP_URL}/verify-account?token=${token}`;

        await sendVerificationEmail(
            user.email,
            verifyUrl
        );

        return NextResponse.json(genericResponse);

    } catch (error) {
        console.error(error);

        return NextResponse.json(
            {
                message: "Internal Server Error",
            },
            {
                status: 500,
            }
        );
    }
}