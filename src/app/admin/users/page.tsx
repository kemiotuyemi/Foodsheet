"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { Search, Shield, Store, User, Trash2 } from "lucide-react";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  createdAt: string;
  vendor: { businessName: string } | null;
  _count: { orders: number };
}

const roleColors: Record<string, "info" | "success" | "default"> = {
  CONSUMER: "info",
  VENDOR: "success",
  ADMIN: "default",
};

const roleIcons: Record<string, typeof User> = {
  CONSUMER: User,
  VENDOR: Store,
  ADMIN: Shield,
};

export default function AdminUsers() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && (session?.user as any)?.role !== "ADMIN") {
      router.push("/c");
    }
  }, [status, session, router]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (roleFilter !== "ALL") params.set("role", roleFilter);
    if (search) params.set("q", search);

    fetch(`/api/admin/users?${params}`)
      .then((r) => r.json())
      .then((data) => Array.isArray(data) && setUsers(data))
      .catch(console.error);
  }, [roleFilter, search]);

  const updateRole = async (userId: string, role: string) => {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role } : u))
    );
  };

  const deleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    await fetch("/api/admin/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage all platform users
        </p>
      </div>

      <Card className="mb-6">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm focus:border-[#1FAA59] focus:outline-none focus:ring-2 focus:ring-[#1FAA59]/20"
            />
          </div>
          <div className="flex gap-2">
            {["ALL", "CONSUMER", "VENDOR", "ADMIN"].map((role) => (
              <button
                key={role}
                onClick={() => setRoleFilter(role)}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  roleFilter === role
                    ? "bg-[#1FAA59] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {role === "ALL" ? "All" : role}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="space-y-2">
        {users.map((user) => {
          const RoleIcon = roleIcons[user.role] || User;
          return (
            <div
              key={user.id}
              className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-sm font-bold text-gray-600">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                    <Badge variant={roleColors[user.role] || "default"}>
                      <RoleIcon className="mr-1 h-3 w-3" />
                      {user.role}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500">{user.email}</p>
                  {user.vendor?.businessName && (
                    <p className="text-xs text-[#1FAA59]">
                      {user.vendor.businessName}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">
                  {user._count.orders} orders
                </span>

                <select
                  value={user.role}
                  onChange={(e) => updateRole(user.id, e.target.value)}
                  className="rounded-lg border border-gray-200 px-2 py-1 text-xs"
                >
                  <option value="CONSUMER">Consumer</option>
                  <option value="VENDOR">Vendor</option>
                  <option value="ADMIN">Admin</option>
                </select>

                <button
                  onClick={() => deleteUser(user.id)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-[#DC2626]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
        {users.length === 0 && (
          <div className="flex flex-col items-center py-12 text-gray-400">
            <User className="mb-2 h-8 w-8" />
            <p className="text-sm">No users found</p>
          </div>
        )}
      </div>
    </>
  );
}
