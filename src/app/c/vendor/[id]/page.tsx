"use client";

import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/ui/navbar";
import { FoodCard } from "@/components/consumer/food-card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, Clock, MapPin, ChevronRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";

interface VendorDetail {
  id: string;
  businessName: string;
  description: string | null;
  address: string;
  rating: number;
  deliveryFee: number;
  isOpen: boolean;
  image: string | null;
  menuItems: {
    id: string;
    name: string;
    description: string | null;
    price: number;
    category: string;
    image: string | null;
    available: boolean;
  }[];
}

export default function VendorPage() {
  const params = useParams();
  const { status } = useSession();
  const router = useRouter();
  const [vendor, setVendor] = useState<VendorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("All");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    fetch(`/api/vendors?id=${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setVendor(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <>
        <Navbar showBack />
        <div className="px-4 pt-4 space-y-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </>
    );
  }

  if (!vendor) {
    return (
      <>
        <Navbar showBack title="Not Found" />
        <div className="flex flex-col items-center py-20 text-gray-400">
          <p className="text-sm">Vendor not found</p>
        </div>
      </>
    );
  }

  const categories = ["All", ...new Set(vendor.menuItems.map((m) => m.category))];
  const filtered =
    activeCategory === "All"
      ? vendor.menuItems
      : vendor.menuItems.filter((m) => m.category === activeCategory);

  return (
    <>
      <Navbar showBack />

      <div className="relative h-48 w-full overflow-hidden bg-gray-100">
        {vendor.image ? (
          <img
            src={vendor.image}
            alt={vendor.businessName}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1FAA59]/20 to-[#1FAA59]/5">
            <span className="text-6xl font-bold text-[#1FAA59]/20">
              {vendor.businessName.charAt(0)}
            </span>
          </div>
        )}
      </div>

      <div className="relative -mt-6 rounded-t-3xl bg-[#FAFAFA] px-4 pt-5">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{vendor.businessName}</h1>
            {vendor.description && (
              <p className="mt-1 text-sm text-gray-500">{vendor.description}</p>
            )}
          </div>
          <Badge variant={vendor.isOpen ? "success" : "danger"}>
            {vendor.isOpen ? "Open" : "Closed"}
          </Badge>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-[#FF8C42] text-[#FF8C42]" />
            {vendor.rating.toFixed(1)}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {vendor.address}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            20-30 min
          </span>
        </div>

        <div className="mt-2 text-sm font-medium text-[#1FAA59]">
          {vendor.deliveryFee === 0
            ? "Free delivery"
            : `${formatPrice(vendor.deliveryFee)} delivery fee`}
        </div>
      </div>

      <div className="mt-4 overflow-x-auto px-4 scrollbar-hide">
        <div className="flex gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? "bg-[#1FAA59] text-white"
                  : "bg-white text-gray-600 border border-gray-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-2 px-4 pb-6">
        {filtered.map((item) => (
          <FoodCard
            key={item.id}
            id={item.id}
            name={item.name}
            description={item.description}
            price={item.price}
            image={item.image}
            category={item.category}
            vendorId={vendor.id}
            vendorName={vendor.businessName}
            available={item.available}
          />
        ))}
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-400">
            No items in this category
          </p>
        )}
      </div>

      <div className="sticky bottom-0 left-0 right-0 border-t border-gray-100 bg-white p-3">
        <Link
          href="/c/cart"
          className="flex items-center justify-center gap-2 rounded-xl bg-[#1FAA59] py-3 text-sm font-medium text-white transition-colors hover:bg-[#1A8F4A]"
        >
          View Cart
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </>
  );
}
