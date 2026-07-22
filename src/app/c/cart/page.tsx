"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/ui/navbar";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/utils";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from "lucide-react";

export default function CartPage() {
  const { status } = useSession();
  const router = useRouter();
  const { items, vendorName, updateQuantity, removeItem, totalPrice, clearCart } =
    useCartStore();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  return (
    <>
      <Navbar title="Cart" showBack />
      <div className="px-4 pt-4">
        {items.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-gray-400">
            <ShoppingBag className="mb-3 h-12 w-12" />
            <p className="text-sm font-medium">Your cart is empty</p>
            <p className="mt-1 text-xs">Add items from a vendor to get started</p>
            <Link
              href="/c"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#1FAA59] px-5 py-2.5 text-sm font-medium text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Browse Vendors
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-3 text-sm text-gray-500">
              Ordering from <span className="font-semibold text-gray-900">{vendorName}</span>
            </div>

            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-3"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-lg font-bold text-gray-300">{item.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-gray-900">{item.name}</h4>
                    <p className="text-sm font-bold text-[#1FAA59]">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-sm font-medium">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-gray-100 bg-white p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-medium">{formatPrice(totalPrice())}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-gray-500">Delivery fee</span>
                <span className="font-medium">Calculated at checkout</span>
              </div>
              <div className="mt-3 border-t border-gray-100 pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-gray-900">Total</span>
                  <span className="text-lg font-bold text-[#1FAA59]">
                    {formatPrice(totalPrice())}
                  </span>
                </div>
              </div>
            </div>

            <Link href="/c/checkout">
              <Button className="mt-4 w-full" size="lg">
                Proceed to Checkout
              </Button>
            </Link>

            <button
              onClick={clearCart}
              className="mt-2 w-full py-2 text-xs text-gray-400 hover:text-[#DC2626]"
            >
              Clear Cart
            </button>
          </>
        )}
      </div>
    </>
  );
}
