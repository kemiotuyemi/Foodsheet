"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Navbar } from "@/components/ui/navbar";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/utils";
import {
  User,
  MapPin,
  CreditCard,
  Heart,
  Clock,
  Settings,
  LogOut,
  ChevronRight,
  Store,
  Shield,
} from "lucide-react";
import Link from "next/link";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const user = session?.user;

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const links = [
    { href: "/c/orders", icon: Clock, label: "Order History" },
    { href: "#", icon: MapPin, label: "Saved Addresses" },
    { href: "#", icon: CreditCard, label: "Payment Methods" },
    { href: "#", icon: Heart, label: "Favorite Vendors" },
    { href: "#", icon: Settings, label: "Settings" },
  ];

  return (
    <>
      <Navbar title="Profile" />
      <div className="px-4 pt-6">
        <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1FAA59]/10 text-lg font-bold text-[#1FAA59]">
            {getInitials(user?.name || "U")}
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">{user?.name || "User"}</h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
            {(user as any)?.role && (
              <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#1FAA59]/10 px-2 py-0.5 text-xs font-medium text-[#1FAA59]">
                {(user as any).role === "ADMIN" ? (
                  <Shield className="h-3 w-3" />
                ) : (user as any).role === "VENDOR" ? (
                  <Store className="h-3 w-3" />
                ) : (
                  <User className="h-3 w-3" />
                )}
                {(user as any).role}
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.label}
                href={link.href}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-gray-400" />
                  {link.label}
                </span>
                <ChevronRight className="h-4 w-4 text-gray-300" />
              </Link>
            );
          })}
        </div>

        {(user as any)?.role === "VENDOR" && (
          <Link
            href="/v"
            className="mt-4 flex items-center justify-between rounded-xl bg-[#1FAA59]/5 px-4 py-3 text-sm font-medium text-[#1FAA59]"
          >
            <span className="flex items-center gap-3">
              <Store className="h-5 w-5" />
              Switch to Vendor Dashboard
            </span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        )}

        {(user as any)?.role === "ADMIN" && (
          <Link
            href="/admin"
            className="mt-4 flex items-center justify-between rounded-xl bg-purple-50 px-4 py-3 text-sm font-medium text-purple-600"
          >
            <span className="flex items-center gap-3">
              <Shield className="h-5 w-5" />
              Admin Dashboard
            </span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        )}

        <div className="mt-8">
          <Button
            variant="danger"
            className="w-full"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
    </>
  );
}
