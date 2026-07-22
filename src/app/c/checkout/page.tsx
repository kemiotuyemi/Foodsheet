"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/ui/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/utils";
import { CreditCard, Banknote, MapPin, Shield } from "lucide-react";

export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { items, vendorId, vendorName, totalPrice, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "delivery">("card");
  const [form, setForm] = useState({
    address: "",
    phone: "",
    instructions: "",
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const createOrder = async (): Promise<string | null> => {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vendorId,
        items: items.map((i) => ({
          menuItemId: i.id,
          quantity: i.quantity,
          price: i.price,
        })),
        total: totalPrice(),
        deliveryAddress: form.address,
        phone: form.phone,
        specialInstructions: form.instructions,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Checkout failed");
    }

    const data = await res.json();
    return data.id;
  };

  const handlePaystackPayment = async (orderId: string) => {
    const res = await fetch("/api/paystack/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId,
        email: (session?.user as any)?.email || "",
        amount: totalPrice(),
      }),
    });

    const data = await res.json();
    if (data.authorization_url) {
      window.location.href = data.authorization_url;
    }
    return data;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);
    setError("");

    try {
      const orderId = await createOrder();
      if (!orderId) return;

      if (paymentMethod === "card") {
        await handlePaystackPayment(orderId);
      } else {
        clearCart();
        setSuccess(true);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <>
        <Navbar showBack />
        <div className="flex flex-col items-center justify-center px-4 pt-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <svg className="h-8 w-8 text-[#22C55E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="mt-4 text-xl font-bold text-gray-900">Order Placed!</h2>
          <p className="mt-1 text-sm text-gray-500">
            Your order has been placed successfully
          </p>
          <div className="mt-8 flex gap-3">
            <Button variant="outline" onClick={() => router.push("/c/orders")}>
              View Orders
            </Button>
            <Button onClick={() => router.push("/c")}>
              Continue Shopping
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar title="Checkout" showBack />
      <div className="px-4 pt-4">
        {error && (
          <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-[#DC2626]">
            {error}
          </div>
        )}

        <div className="rounded-xl border border-gray-100 bg-white p-4">
          <h3 className="text-sm font-semibold text-gray-900">Order Summary</h3>
          <div className="mt-3 space-y-2">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">
                  {item.name} x{item.quantity}
                </span>
                <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 border-t border-gray-100 pt-3 flex items-center justify-between">
            <span className="font-semibold">Total</span>
            <span className="text-lg font-bold text-[#1FAA59]">{formatPrice(totalPrice())}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            id="phone"
            label="Phone Number"
            placeholder="080 XXX XXX XX"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            required
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Delivery Address
            </label>
            <textarea
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition-all focus:border-[#1FAA59] focus:outline-none focus:ring-2 focus:ring-[#1FAA59]/20"
              rows={3}
              placeholder="Hostel name, room number, campus landmark"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              required
            />
          </div>
          <Input
            id="instructions"
            label="Special Instructions (optional)"
            placeholder="E.g., opposite the library gate"
            value={form.instructions}
            onChange={(e) => setForm({ ...form, instructions: e.target.value })}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Method
            </label>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`flex w-full items-center gap-3 rounded-xl border-2 p-3.5 text-left transition-all ${
                  paymentMethod === "card"
                    ? "border-[#1FAA59] bg-[#1FAA59]/5"
                    : "border-gray-100 bg-white hover:border-gray-200"
                }`}
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  paymentMethod === "card" ? "bg-[#1FAA59]/10" : "bg-gray-100"
                }`}>
                  <CreditCard className={`h-5 w-5 ${
                    paymentMethod === "card" ? "text-[#1FAA59]" : "text-gray-400"
                  }`} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Pay with Card</p>
                  <p className="text-xs text-gray-500">Pay securely via Paystack</p>
                </div>
                {paymentMethod === "card" && (
                  <div className="ml-auto h-4 w-4 rounded-full border-4 border-[#1FAA59]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("delivery")}
                className={`flex w-full items-center gap-3 rounded-xl border-2 p-3.5 text-left transition-all ${
                  paymentMethod === "delivery"
                    ? "border-[#1FAA59] bg-[#1FAA59]/5"
                    : "border-gray-100 bg-white hover:border-gray-200"
                }`}
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  paymentMethod === "delivery" ? "bg-[#1FAA59]/10" : "bg-gray-100"
                }`}>
                  <Banknote className={`h-5 w-5 ${
                    paymentMethod === "delivery" ? "text-[#1FAA59]" : "text-gray-400"
                  }`} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Pay on Delivery</p>
                  <p className="text-xs text-gray-500">Cash payment at delivery</p>
                </div>
                {paymentMethod === "delivery" && (
                  <div className="ml-auto h-4 w-4 rounded-full border-4 border-[#1FAA59]" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2.5">
            <Shield className="h-4 w-4 text-blue-600" />
            <p className="text-xs text-blue-700">Your payment is secure and encrypted</p>
          </div>

          <Button type="submit" loading={loading} className="w-full" size="lg">
            {paymentMethod === "card"
              ? `Pay ${formatPrice(totalPrice())} with Card`
              : `Place Order · ${formatPrice(totalPrice())}`}
          </Button>
        </form>
      </div>
    </>
  );
}
