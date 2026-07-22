"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice, formatDate } from "@/lib/utils";

interface Order {
  id: string;
  status: string;
  total: number;
  createdAt: string;
  deliveryAddress: string | null;
  phone: string | null;
  specialInstructions: string | null;
  customer: { name: string; phone: string | null };
  items: { quantity: number; menuItem: { name: string } }[];
}

const statusFlow = ["PENDING", "ACCEPTED", "PREPARING", "READY", "DELIVERED"];

const statusBadge: Record<string, { label: string; variant: "warning" | "info" | "success" | "danger" }> = {
  PENDING: { label: "Pending", variant: "warning" },
  ACCEPTED: { label: "Accepted", variant: "info" },
  PREPARING: { label: "Preparing", variant: "info" },
  READY: { label: "Ready", variant: "success" },
  DELIVERED: { label: "Delivered", variant: "success" },
  CANCELLED: { label: "Cancelled", variant: "danger" },
};

export default function VendorOrders() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);

  const fetchOrders = () => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data) => Array.isArray(data) && setOrders(data))
      .catch(console.error);
  };

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (orderId: string, status: string) => {
    await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    fetchOrders();
  };

  const getNextStatus = (current: string) => {
    const idx = statusFlow.indexOf(current);
    if (idx < statusFlow.length - 1) return statusFlow[idx + 1];
    return null;
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="mt-1 text-sm text-gray-500">Manage incoming orders</p>
      </div>

      <div className="space-y-3">
        {orders.map((order) => {
          const badge = statusBadge[order.status] || statusBadge.PENDING;
          const next = getNextStatus(order.status);
          return (
            <div key={order.id} className="rounded-xl border border-gray-100 bg-white p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1FAA59]/10 text-sm font-bold text-[#1FAA59]">
                    {order.customer.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {order.customer.name}
                    </p>
                    <p className="text-xs text-gray-500">{order.customer.phone}</p>
                  </div>
                </div>
                <Badge variant={badge.variant}>{badge.label}</Badge>
              </div>

              <div className="mt-3 text-sm text-gray-600">
                {order.items.map((item, i) => (
                  <span key={i}>
                    {item.quantity}x {item.menuItem.name}
                    {i < order.items.length - 1 ? ", " : ""}
                  </span>
                ))}
              </div>

              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-gray-400">{formatDate(order.createdAt)}</span>
                <span className="font-bold text-[#1FAA59]">{formatPrice(order.total)}</span>
              </div>

              {order.specialInstructions && (
                <div className="mt-2 rounded-lg bg-gray-50 p-2 text-xs text-gray-500">
                  📝 {order.specialInstructions}
                </div>
              )}

              {next && (
                <div className="mt-3 flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => updateStatus(order.id, next)}
                    className="flex-1"
                  >
                    Mark as {badge.label === "Pending" ? "Accepted" : next}
                  </Button>
                  {order.status === "PENDING" && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => updateStatus(order.id, "CANCELLED")}
                    >
                      Reject
                    </Button>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {orders.length === 0 && (
          <div className="flex flex-col items-center py-12 text-gray-400">
            <p className="text-sm">No orders yet</p>
          </div>
        )}
      </div>
    </>
  );
}
