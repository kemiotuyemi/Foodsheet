"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  ClipboardList,
  ClipboardCheck,
  BarChart3,
  Settings,
  Users,
  Globe,
  LogOut,
  ArrowLeft,
  Shield,
} from "lucide-react";
import { signOut } from "next-auth/react";

interface SidebarProps {
  type: "vendor" | "admin";
}

const vendorLinks = [
  { href: "/v", label: "Dashboard", icon: LayoutDashboard },
  { href: "/v/orders", label: "Orders", icon: ClipboardCheck },
  { href: "/v/menu", label: "Menu", icon: ClipboardList },
  { href: "/v/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/v/settings", label: "Settings", icon: Settings },
  { href: "/v/verification", label: "Verification", icon: Shield },
];

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/campuses", label: "Campuses", icon: Globe },
  { href: "/admin/verification", label: "Verification", icon: Shield },
  { href: "/admin/app-management", label: "App Settings", icon: Globe },
];

export function Sidebar({ type }: SidebarProps) {
  const pathname = usePathname();
  const links = type === "vendor" ? vendorLinks : adminLinks;

  return (
    <aside className="hidden w-64 border-r border-gray-100 bg-white lg:flex lg:flex-col">
      <div className="flex h-14 items-center gap-2 border-b border-gray-100 px-5">
        <img src="/logo.svg" alt="Foodsheet" className="h-8 w-8" />
        <span className="font-semibold text-gray-900">Foodsheet</span>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {links.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-[#1FAA59]/10 text-[#1FAA59]"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <Icon className="h-5 w-5" />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-gray-100 p-3">
        <Link
          href={type === "vendor" ? "/c" : "/v"}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
        >
          <ArrowLeft className="h-5 w-5" />
          {type === "vendor" ? "Consumer View" : "Vendor View"}
        </Link>
        <button
          onClick={() => signOut()}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
