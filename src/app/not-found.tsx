"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 text-4xl">404</div>
      <h2 className="text-lg font-semibold text-gray-900">Page not found</h2>
      <p className="mt-1 text-sm text-gray-500">The page you are looking for does not exist.</p>
      <Link href="/" className="mt-6">
        <Button>Go Home</Button>
      </Link>
    </div>
  );
}
