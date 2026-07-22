import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const q = searchParams.get("q");
  const mine = searchParams.get("mine");
  const campusId = searchParams.get("campusId");

  try {
    if (mine) {
      const session = await getServerSession(authOptions);
      if (!session || (session.user as any).role !== "VENDOR") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const vendor = await prisma.vendor.findUnique({
        where: { ownerId: (session.user as any).id },
        include: { menuItems: true },
      });
      if (!vendor) {
        return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
      }
      return NextResponse.json(vendor);
    }

    if (id) {
      const vendor = await prisma.vendor.findUnique({
        where: { id },
        include: {
          menuItems: {
            orderBy: { category: "asc" },
          },
        },
      });
      if (!vendor) {
        return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
      }
      return NextResponse.json(vendor);
    }

    const where: any = {};
    if (q) {
      where.OR = [
        { businessName: { contains: q, mode: "insensitive" } },
        { menuItems: { some: { name: { contains: q, mode: "insensitive" } } } },
      ];
    }
    if (campusId) {
      where.campuses = { some: { campusId } };
    }

    const vendors = await prisma.vendor.findMany({
      where,
      include: {
        _count: { select: { menuItems: true } },
        campuses: { select: { campusId: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(vendors);
  } catch (error) {
    console.error("Vendors fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch vendors" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "VENDOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as any).id;

  try {
    const { businessName, description, address, deliveryFee, deliveryRadius, minOrder, isOpen } =
      await request.json();

    const vendor = await prisma.vendor.findUnique({ where: { ownerId: userId } });
    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    const updated = await prisma.vendor.update({
      where: { id: vendor.id },
      data: {
        ...(businessName && { businessName }),
        ...(description !== undefined && { description }),
        ...(address && { address }),
        ...(deliveryFee !== undefined && { deliveryFee: parseFloat(deliveryFee) }),
        ...(deliveryRadius !== undefined && { deliveryRadius: parseFloat(deliveryRadius) }),
        ...(minOrder !== undefined && { minOrder: parseFloat(minOrder) }),
        ...(isOpen !== undefined && { isOpen }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Vendor update error:", error);
    return NextResponse.json({ error: "Failed to update vendor" }, { status: 500 });
  }
}
