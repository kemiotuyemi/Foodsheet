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

    const orders = await prisma.order.findMany({
      where: { vendorId: vendor.id },
      include: {
        items: { include: { menuItem: { select: { name: true } } } },
      },
    });

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const ordersByStatus: Record<string, number> = {};
    orders.forEach((o) => {
      ordersByStatus[o.status] = (ordersByStatus[o.status] || 0) + 1;
    });

    const itemCounts: Record<string, number> = {};
    orders.forEach((o) => {
      o.items.forEach((i) => {
        itemCounts[i.menuItem.name] = (itemCounts[i.menuItem.name] || 0) + i.quantity;
      });
    });

    const popularItems = Object.entries(itemCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const reviews = await prisma.review.aggregate({
      where: { vendorId: vendor.id },
      _avg: { rating: true },
    });

    return NextResponse.json({
      totalOrders,
      totalRevenue,
      averageRating: reviews._avg.rating || 0,
      ordersByStatus,
      popularItems,
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 });
  }
}
