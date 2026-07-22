"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice, formatDate } from "@/lib/utils";
import {
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Clock,
} from "lucide-react";

interface DashboardData {
  todayOrders: number;
  todayRevenue: number;
  pendingOrders: number;
  totalMenuItems: number;
  recentOrders: any[];
}

export default function VendorDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<DashboardData>({
    todayOrders: 0,
    todayRevenue: 0,
    pendingOrders: 0,
    totalMenuItems: 0,
    recentOrders: [],
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && (session?.user as any)?.role === "CONSUMER") {
      router.push("/c");
    }
  }, [status, session, router]);

  useEffect(() => {
    fetch("/api/v/dashboard")
      .then((r) => r.json())
      .then(setData)
      .catch(console.error);
  }, []);

  if (status === "loading") {
    return <div className="flex items-center justify-center py-20">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1FAA59] border-t-transparent" />
    </div>;
  }

  const stats = [
    {
      label: "Today's Orders",
      value: data.todayOrders,
      icon: ShoppingBag,
      color: "text-[#1FAA59]",
      bg: "bg-[#1FAA59]/10",
    },
    {
      label: "Today's Revenue",
      value: formatPrice(data.todayRevenue),
      icon: DollarSign,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      label: "Pending Orders",
      value: data.pendingOrders,
      icon: Clock,
      color: "text-[#FF8C42]",
      bg: "bg-orange-100",
    },
    {
      label: "Menu Items",
      value: data.totalMenuItems,
      icon: TrendingUp,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
  ];

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Vendor Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your business</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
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

      <div className="mt-8">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Recent Orders</h2>
        <Card>
          {data.recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">No orders yet</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {data.recentOrders.map((order: any) => (
                <div key={order.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {order.customer?.name || "Customer"}
                    </p>
                    <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">{formatPrice(order.total)}</span>
                    <Badge
                      variant={
                        order.status === "PENDING"
                          ? "warning"
                          : order.status === "DELIVERED"
                          ? "success"
                          : "info"
                      }
                    >
                      {order.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
