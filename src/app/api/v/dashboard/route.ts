import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "VENDOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as any).id;

  try {
    const vendor = await prisma.vendor.findUnique({ where: { ownerId: userId } });
    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayOrders, todayRevenue, pendingOrders, totalMenuItems, recentOrders] =
      await Promise.all([
        prisma.order.count({
          where: { vendorId: vendor.id, createdAt: { gte: today } },
        }),
        prisma.order.aggregate({
          where: { vendorId: vendor.id, createdAt: { gte: today } },
          _sum: { total: true },
        }),
        prisma.order.count({
          where: { vendorId: vendor.id, status: "PENDING" },
        }),
        prisma.menuItem.count({ where: { vendorId: vendor.id } }),
        prisma.order.findMany({
          where: { vendorId: vendor.id },
          take: 5,
          orderBy: { createdAt: "desc" },
          include: {
            customer: { select: { name: true } },
          },
        }),
      ]);

    return NextResponse.json({
      todayOrders,
      todayRevenue: todayRevenue._sum.total || 0,
      pendingOrders,
      totalMenuItems,
      recentOrders,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}
