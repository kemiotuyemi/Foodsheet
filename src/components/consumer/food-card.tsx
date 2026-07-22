"use client";

import { Plus } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart";

interface FoodCardProps {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  image?: string | null;
  category?: string;
  vendorId: string;
  vendorName: string;
  available: boolean;
}

export function FoodCard({
  id,
  name,
  description,
  price,
  image,
  vendorId,
  vendorName,
  available,
}: FoodCardProps) {
  const addItem = useCartStore((s) => s.addItem);

  if (!available) {
    return (
      <div className="relative overflow-hidden rounded-xl border border-gray-100 bg-gray-50 p-3 opacity-60">
        <div className="flex items-center gap-3">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gray-200">
            <span className="text-xs font-medium text-gray-400">N/A</span>
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-medium text-gray-400 line-through">{name}</h4>
            <p className="mt-0.5 text-xs text-gray-400">Currently unavailable</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-3 transition-all hover:border-gray-200 hover:shadow-sm">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100">
        {image ? (
          <img src={image} alt={name} className="h-full w-full object-cover" />
        ) : (
          <span className="text-lg font-bold text-gray-300">{name.charAt(0)}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="text-sm font-semibold text-gray-900">{name}</h4>
        {description && (
          <p className="mt-0.5 text-xs text-gray-500 line-clamp-1">{description}</p>
        )}
        <p className="mt-1 text-sm font-bold text-[#1FAA59]">{formatPrice(price)}</p>
      </div>
      <button
        onClick={() => addItem({ id, name, price, image, vendorId, vendorName })}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1FAA59] text-white transition-colors hover:bg-[#1A8F4A] active:scale-95"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
