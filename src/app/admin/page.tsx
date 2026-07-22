"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice, formatDate } from "@/lib/utils";
import {
  Users,
  Store,
  ShoppingBag,
  DollarSign,
  TrendingUp,
} from "lucide-react";

interface AdminStats {
  totalUsers: number;
  totalVendors: number;
  totalOrders: number;
  totalRevenue: number;
  recentOrders: any[];
  roleCounts: Record<string, number>;
}

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalVendors: 0,
    totalOrders: 0,
    totalRevenue: 0,
    recentOrders: [],
    roleCounts: {},
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && (session?.user as any)?.role !== "ADMIN") {
      router.push("/c");
    }
  }, [status, session, router]);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then(setStats)
      .catch(console.error);
  }, []);

  const statCards = [
    {
      label: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      label: "Total Vendors",
      value: stats.totalVendors,
      icon: Store,
      color: "text-[#1FAA59]",
      bg: "bg-[#1FAA59]/10",
    },
    {
      label: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: "text-[#FF8C42]",
      bg: "bg-orange-100",
    },
    {
      label: "Revenue",
      value: formatPrice(stats.totalRevenue),
      icon: DollarSign,
      color: "text-green-600",
      bg: "bg-green-100",
    },
  ];

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Platform overview and management
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg}`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold text-gray-900">Users by Role</h3>
          <div className="space-y-3">
            {Object.entries(stats.roleCounts).map(([role, count]) => (
              <div key={role} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{role}</span>
                <div className="flex items-center gap-2">
                  <div className="flex h-2 rounded-full bg-[#1FAA59]/20"
                    style={{ width: `${Math.min((count / stats.totalUsers) * 200, 200)}px` }}
                  />
                  <span className="font-medium w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
            {Object.keys(stats.roleCounts).length === 0 && (
              <p className="text-sm text-gray-400">No data</p>
            )}
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold text-gray-900">Recent Orders</h3>
          <div className="divide-y divide-gray-100">
            {stats.recentOrders.map((order: any) => (
              <div key={order.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {order.customer?.name || "Customer"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {order.vendor?.businessName} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{formatPrice(order.total)}</span>
                  <Badge
                    variant={
                      order.status === "DELIVERED"
                        ? "success"
                        : order.status === "CANCELLED"
                        ? "danger"
                        : "warning"
                    }
                    className="text-[10px]"
                  >
                    {order.status}
                  </Badge>
                </div>
              </div>
            ))}
            {stats.recentOrders.length === 0 && (
              <p className="py-4 text-center text-sm text-gray-400">No orders yet</p>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
