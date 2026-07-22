"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";
import { TrendingUp, DollarSign, ShoppingBag, Star } from "lucide-react";

interface Analytics {
  totalOrders: number;
  totalRevenue: number;
  averageRating: number;
  ordersByStatus: Record<string, number>;
  popularItems: { name: string; count: number }[];
}

export default function VendorAnalytics() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<Analytics>({
    totalOrders: 0,
    totalRevenue: 0,
    averageRating: 0,
    ordersByStatus: {},
    popularItems: [],
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then(setData)
      .catch(console.error);
  }, []);

  const stats = [
    {
      label: "Total Orders",
      value: data.totalOrders,
      icon: ShoppingBag,
      color: "text-[#1FAA59]",
      bg: "bg-[#1FAA59]/10",
    },
    {
      label: "Total Revenue",
      value: formatPrice(data.totalRevenue),
      icon: DollarSign,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      label: "Avg Rating",
      value: data.averageRating.toFixed(1),
      icon: Star,
      color: "text-[#FF8C42]",
      bg: "bg-orange-100",
    },
    {
      label: "Completion Rate",
      value: data.totalOrders > 0
        ? `${Math.round(((data.ordersByStatus.DELIVERED || 0) / data.totalOrders) * 100)}%`
        : "0%",
      icon: TrendingUp,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
  ];

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="mt-1 text-sm text-gray-500">Track your performance</p>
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

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold text-gray-900">Orders by Status</h3>
          <div className="space-y-3">
            {Object.entries(data.ordersByStatus).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{status}</span>
                <div className="flex items-center gap-2">
                  <div className="h-2 rounded-full bg-[#1FAA59]/20"
                    style={{
                      width: `${(count / data.totalOrders) * 100}px`,
                      maxWidth: "150px",
                    }}
                  />
                  <span className="font-medium w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold text-gray-900">Popular Items</h3>
          <div className="space-y-3">
            {data.popularItems.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{item.name}</span>
                <span className="font-medium">{item.count} orders</span>
              </div>
            ))}
            {data.popularItems.length === 0 && (
              <p className="text-sm text-gray-400">No data yet</p>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
