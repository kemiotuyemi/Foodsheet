import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { email, name, phone, password, role, businessName } = await request.json();

    if (!email || !name || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const otpVerified = await prisma.verificationToken.findFirst({
      where: { email, type: "signup", usedAt: { not: null } },
      orderBy: { createdAt: "desc" },
    });

    if (!otpVerified) {
      return NextResponse.json({ error: "Email not verified" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        role: role || "CONSUMER",
        ...(role === "VENDOR" && businessName
          ? {
              vendor: {
                create: {
                  businessName,
                  address: "",
                },
              },
            }
          : {}),
      },
    });

    return NextResponse.json(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      { status: 201 }
    );
  } catch (error) {
    console.error("complete-signup error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
