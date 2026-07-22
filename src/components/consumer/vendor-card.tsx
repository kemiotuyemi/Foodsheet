import Link from "next/link";
import { Star, Clock, MapPin } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface VendorCardProps {
  id: string;
  name: string;
  image?: string | null;
  rating: number;
  deliveryFee: number;
  deliveryTime?: string;
  address: string;
  isOpen: boolean;
  category?: string;
}

export function VendorCard({
  id,
  name,
  image,
  rating,
  deliveryFee,
  deliveryTime,
  address,
  isOpen,
  category,
}: VendorCardProps) {
  return (
    <Link href={`/c/vendor/${id}`} className="block">
      <div className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white transition-all hover:shadow-lg hover:-translate-y-0.5">
        <div className="relative h-32 w-full overflow-hidden bg-gray-100">
          {image ? (
            <img src={image} alt={name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1FAA59]/10 to-[#1FAA59]/5">
              <span className="text-3xl font-bold text-[#1FAA59]/30">
                {name.charAt(0)}
              </span>
            </div>
          )}
          {!isOpen && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <span className="rounded-full bg-gray-900 px-3 py-1 text-xs font-medium text-white">
                Closed
              </span>
            </div>
          )}
          {category && (
            <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-medium text-gray-700 backdrop-blur-sm">
              {category}
            </span>
          )}
        </div>
        <div className="p-3">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-gray-900">{name}</h3>
            <div className="flex items-center gap-1 text-sm">
              <Star className="h-3.5 w-3.5 fill-[#FF8C42] text-[#FF8C42]" />
              <span className="font-medium text-gray-700">{rating.toFixed(1)}</span>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {address.slice(0, 20)}...
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {deliveryTime || "20-30 min"}
            </span>
          </div>
          <div className="mt-2 text-xs font-medium text-[#1FAA59]">
            {deliveryFee === 0 ? "Free delivery" : `${formatPrice(deliveryFee)} delivery`}
          </div>
        </div>
      </div>
    </Link>
  );
}
