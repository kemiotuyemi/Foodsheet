"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { SearchBar } from "@/components/consumer/search-bar";
import { VendorCard } from "@/components/consumer/vendor-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Navbar } from "@/components/ui/navbar";
import { Utensils, TrendingUp, MapPin } from "lucide-react";
import { useCampusStore } from "@/store/campus";

interface Vendor {
  id: string;
  businessName: string;
  image: string | null;
  rating: number;
  deliveryFee: number;
  address: string;
  isOpen: boolean;
  _count: { menuItems: number };
}

const categories = [
  { name: "All", icon: "🍽️" },
  { name: "African", icon: "🍛" },
  { name: "Fast Food", icon: "🍔" },
  { name: "Drinks", icon: "🥤" },
  { name: "Pastries", icon: "🥐" },
  { name: "Suya", icon: "🥩" },
];

export default function ConsumerHome() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const { campus } = useCampusStore();
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    const url = campus
      ? `/api/vendors?campusId=${campus.id}`
      : "/api/vendors";
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setVendors(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [campus]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1FAA59] border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="px-4 pt-4">
        <SearchBar />
        {campus && (
          <div className="mt-2 flex items-center gap-2 rounded-xl bg-[#1FAA59]/5 px-3 py-2">
            <MapPin className="h-3.5 w-3.5 text-[#1FAA59]" />
            <span className="text-xs font-medium text-[#1FAA59]">{campus.name}</span>
          </div>
        )}
      </div>

      <div className="mt-4 overflow-x-auto px-4 scrollbar-hide">
        <div className="flex gap-2">
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setActiveCategory(cat.name)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                activeCategory === cat.name
                  ? "bg-[#1FAA59] text-white"
                  : "bg-white text-gray-600 border border-gray-100"
              }`}
            >
              <span>{cat.icon}</span>
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <section className="mt-6 px-4">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="h-4 w-4 text-[#1FAA59]" />
          <h2 className="text-base font-semibold text-gray-900">Nearby Vendors</h2>
        </div>
        <div className="grid gap-3">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-44 w-full" />
              ))
            : vendors.map((vendor) => (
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
          {!loading && vendors.length === 0 && (
            <div className="flex flex-col items-center py-12 text-gray-400">
              <Utensils className="mb-2 h-8 w-8" />
              <p className="text-sm">No vendors available yet</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
