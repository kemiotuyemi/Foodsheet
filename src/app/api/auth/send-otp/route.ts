import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request: Request) {
  try {
    const { email, type } = await request.json();

    if (!email || !type) {
      return NextResponse.json({ error: "Email and type are required" }, { status: 400 });
    }

    if (!["signup", "forgot-password"].includes(type)) {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (type === "signup" && existingUser) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 });
    }
    if (type === "forgot-password" && !existingUser) {
      return NextResponse.json({ error: "No account with this email" }, { status: 400 });
    }

    await prisma.verificationToken.deleteMany({
      where: { email, type, usedAt: null },
    });

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.verificationToken.create({
      data: { email, token: otp, type, expiresAt },
    });

    try {
      await resend.emails.send({
        from: "Foodsheet <noreply@foodsheet.app>",
        to: email,
        subject: type === "signup" ? "Verify your email" : "Reset your password",
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
            <h1 style="color: #1FAA59;">Foodsheet</h1>
            <h2>${type === "signup" ? "Email Verification" : "Password Reset"}</h2>
            <p>Your OTP code is:</p>
            <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; padding: 16px; background: #f0fdf4; border-radius: 12px; color: #1FAA59;">
              ${otp}
            </div>
            <p style="color: #666;">This code expires in 10 minutes.</p>
            <p style="color: #999; font-size: 12px;">If you didn't request this, ignore this email.</p>
          </div>
        `,
      });
    } catch {
      await prisma.verificationToken.deleteMany({
        where: { email, token: otp, type },
      });
      return NextResponse.json({ error: "Failed to send email. Check RESEND_API_KEY." }, { status: 500 });
    }

    return NextResponse.json({ message: "OTP sent" });
  } catch (error) {
    console.error("send-otp error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
