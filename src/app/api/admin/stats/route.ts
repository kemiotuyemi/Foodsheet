import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [totalUsers, totalVendors, totalOrders, totalRevenue, recentOrders, roleCounts] =
      await Promise.all([
        prisma.user.count(),
        prisma.vendor.count(),
        prisma.order.count(),
        prisma.order.aggregate({ _sum: { total: true } }),
        prisma.order.findMany({
          take: 5,
          orderBy: { createdAt: "desc" },
          include: {
            customer: { select: { name: true } },
            vendor: { select: { businessName: true } },
          },
        }),
        prisma.user.groupBy({
          by: ["role"],
          _count: true,
        }),
      ]);

    return NextResponse.json({
      totalUsers,
      totalVendors,
      totalOrders,
      totalRevenue: totalRevenue._sum.total || 0,
      recentOrders,
      roleCounts: roleCounts.reduce(
        (acc, r) => ({ ...acc, [r.role]: r._count }),
        {} as Record<string, number>
      ),
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
