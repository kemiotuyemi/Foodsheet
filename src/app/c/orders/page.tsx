"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/ui/navbar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, formatDate } from "@/lib/utils";
import { Package } from "lucide-react";

interface Order {
  id: string;
  status: string;
  total: number;
  createdAt: string;
  vendor: { businessName: string };
  items: { quantity: number; menuItem: { name: string } }[];
}

const statusBadge: Record<string, { label: string; variant: "warning" | "info" | "success" | "danger" | "default" }> = {
  PENDING: { label: "Pending", variant: "warning" },
  ACCEPTED: { label: "Accepted", variant: "info" },
  PREPARING: { label: "Preparing", variant: "info" },
  READY: { label: "Ready", variant: "success" },
  DELIVERED: { label: "Delivered", variant: "success" },
  CANCELLED: { label: "Cancelled", variant: "danger" },
};

const tabs = ["Active", "Completed", "Cancelled"];

export default function OrdersPage() {
  const { status: authStatus } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Active");

  useEffect(() => {
    if (authStatus === "unauthenticated") router.push("/login");
  }, [authStatus, router]);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = orders.filter((o) => {
    if (activeTab === "Active") return ["PENDING", "ACCEPTED", "PREPARING", "READY"].includes(o.status);
    if (activeTab === "Completed") return o.status === "DELIVERED";
    return o.status === "CANCELLED";
  });

  return (
    <>
      <Navbar title="Orders" />
      <div className="mt-3 flex gap-2 px-4">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab
                ? "bg-[#1FAA59] text-white"
                : "bg-white text-gray-600 border border-gray-100"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3 px-4 pb-6">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))
          : filtered.map((order) => {
              const badge = statusBadge[order.status] || statusBadge.PENDING;
              return (
                <div
                  key={order.id}
                  className="rounded-xl border border-gray-100 bg-white p-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-gray-900">
                      {order.vendor.businessName}
                    </h4>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    {order.items.map((item, i) => (
                      <span key={i}>
                        {item.quantity}x {item.menuItem.name}
                        {i < order.items.length - 1 ? ", " : ""}
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-gray-400">{formatDate(order.createdAt)}</span>
                    <span className="font-bold text-[#1FAA59]">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>
              );
            })}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center py-12 text-gray-400">
            <Package className="mb-2 h-8 w-8" />
            <p className="text-sm">No {activeTab.toLowerCase()} orders</p>
          </div>
        )}
      </div>
    </>
  );
}
