"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const vendorMode = searchParams.get("role") === "vendor";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    businessName: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          role: vendorMode ? "VENDOR" : "CONSUMER",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }

      router.push("/login");
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <img src="/logo.svg" alt="Foodsheet" className="h-10 w-10" />
            <span className="text-xl font-bold text-gray-900">Foodsheet</span>
          </Link>
          <h1 className="mt-6 text-2xl font-bold text-gray-900">
            {vendorMode ? "Register Your Business" : "Create Account"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {vendorMode
              ? "Start receiving orders today"
              : "Join Foodsheet and order food"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-[#DC2626]">
              {error}
            </div>
          )}

          <Input
            id="name"
            label="Full Name"
            placeholder="John Doe"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            id="email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <Input
            id="phone"
            label="Phone Number"
            type="tel"
            placeholder="080 XXX XXX XX"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          {vendorMode && (
            <Input
              id="businessName"
              label="Business Name"
              placeholder="My Food Business"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              required
            />
          )}
          <Input
            id="password"
            label="Password"
            type="password"
            placeholder="Create a password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            minLength={6}
          />

          <Button type="submit" loading={loading} className="w-full">
            {vendorMode ? "Register Business" : "Create Account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-[#1FAA59] hover:underline">
            Sign in
          </Link>
        </p>

        <div className="mt-4 text-center">
          <Link
            href={vendorMode ? "/register" : "/register?role=vendor"}
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            {vendorMode ? "Register as customer" : "Register as vendor"}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1FAA59] border-t-transparent" />
      </div>
    }>
      <RegisterForm />
    </Suspense>
  );
}
