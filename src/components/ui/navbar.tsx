"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { ChevronLeft, LogOut, Settings, Store, Shield } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface NavbarProps {
  title?: string;
  showBack?: boolean;
  backHref?: string;
  className?: string;
  rightAction?: React.ReactNode;
}

export function Navbar({ title, showBack, backHref, className, rightAction }: NavbarProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const role = (session?.user as any)?.role;

  return (
    <header className={cn("sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-lg", className)}>
      <div className="mx-auto flex h-14 max-w-lg items-center justify-between px-4">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={() => (backHref ? router.push(backHref) : router.back())}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          {title && (
            <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
          )}
        </div>
        <div className="flex items-center gap-1">
          {rightAction}
          {role === "VENDOR" && (
            <Link
              href="/v"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100"
            >
              <Store className="h-5 w-5" />
            </Link>
          )}
          {role === "ADMIN" && (
            <Link
              href="/admin"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100"
            >
              <Shield className="h-5 w-5" />
            </Link>
          )}
          {session && (
            <button
              onClick={() => signOut()}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100"
            >
              <LogOut className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
