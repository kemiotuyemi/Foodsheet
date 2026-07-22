import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "VENDOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const vendor = await prisma.vendor.findUnique({
      where: { ownerId: (session.user as any).id },
      include: { campuses: { include: { campus: true } } },
    });
    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }
    return NextResponse.json(vendor.campuses.map((vc) => vc.campus));
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch vendor campuses" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "VENDOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { campusIds } = await request.json();
    const vendor = await prisma.vendor.findUnique({
      where: { ownerId: (session.user as any).id },
    });
    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    await prisma.vendorCampus.deleteMany({ where: { vendorId: vendor.id } });
    for (const campusId of campusIds) {
      await prisma.vendorCampus.create({
        data: { vendorId: vendor.id, campusId },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update vendor campuses" }, { status: 500 });
  }
}
