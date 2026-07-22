import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "VENDOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { verificationName, verificationReg, verificationDoc } = await request.json();
    const userId = (session.user as any).id;

    const vendor = await prisma.vendor.findUnique({ where: { ownerId: userId } });
    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    await prisma.vendor.update({
      where: { id: vendor.id },
      data: {
        verificationStatus: "PENDING",
        verificationName,
        verificationReg,
        verificationDoc,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to submit verification" }, { status: 500 });
  }
}
