"use client";

import { Suspense } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { VendorCard } from "@/components/consumer/vendor-card";
import { SearchBar } from "@/components/consumer/search-bar";
import { Navbar } from "@/components/ui/navbar";
import { Search } from "lucide-react";

function SearchContent() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    setLoading(true);
    fetch(`/api/vendors?q=${encodeURIComponent(query)}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setResults(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [query]);

  return (
    <>
      <Navbar showBack />
      <div className="px-4 pt-4">
        <SearchBar />
      </div>
      <div className="mt-6 px-4">
        {query && (
          <p className="mb-3 text-sm text-gray-500">
            {loading
              ? "Searching..."
              : `${results.length} result${results.length !== 1 ? "s" : ""} for "${query}"`}
          </p>
        )}
        <div className="grid gap-3">
          {results.map((vendor: any) => (
            <VendorCard
              key={vendor.id}
              id={vendor.id}
              name={vendor.businessName}
              image={vendor.image}
              rating={vendor.rating}
              deliveryFee={vendor.deliveryFee}
              address={vendor.address}
              isOpen={vendor.isOpen}
            />
          ))}
        </div>
        {!query && (
          <div className="flex flex-col items-center py-20 text-gray-400">
            <Search className="mb-2 h-8 w-8" />
            <p className="text-sm">Search for food or vendors</p>
          </div>
        )}
        {query && !loading && results.length === 0 && (
          <div className="flex flex-col items-center py-12 text-gray-400">
            <Search className="mb-2 h-8 w-8" />
            <p className="text-sm">No results found</p>
          </div>
        )}
      </div>
    </>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1FAA59] border-t-transparent" />
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
