"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, KeyRound, User, ArrowLeft, Building2, UserCheck } from "lucide-react";

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "vendor" ? "VENDOR" : "CONSUMER";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [role, setRole] = useState<"CONSUMER" | "VENDOR">(initialRole);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    password: "",
    confirmPassword: "",
    businessName: "",
  });

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, type: "signup" }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send OTP");
        return;
      }

      setStep(2);
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, type: "signup" }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid OTP");
        return;
      }

      setStep(3);
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords don't match");
      setLoading(false);
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/complete-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name: form.name,
          phone: form.phone,
          password: form.password,
          role,
          businessName: role === "VENDOR" ? form.businessName : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }

      const signInResult = await signIn("credentials", {
        email,
        password: form.password,
        redirect: false,
      });

      if (signInResult?.error) {
        router.push("/login");
        return;
      }

      router.push(role === "VENDOR" ? "/v" : "/c");
      router.refresh();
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

          {step === 1 && (
            <>
              <h1 className="mt-6 text-2xl font-bold text-gray-900">Create Account</h1>
              <p className="mt-1 text-sm text-gray-500">Enter your email to get started</p>
            </>
          )}
          {step === 2 && (
            <>
              <h1 className="mt-6 text-2xl font-bold text-gray-900">Verify Email</h1>
              <p className="mt-1 text-sm text-gray-500">
                We sent a 6-digit code to <span className="font-medium text-gray-700">{email}</span>
              </p>
            </>
          )}
          {step === 3 && (
            <>
              <h1 className="mt-6 text-2xl font-bold text-gray-900">Complete Profile</h1>
              <p className="mt-1 text-sm text-gray-500">Set up your account</p>
            </>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-[#DC2626]">
            {error}
          </div>
        )}

        {/* Step indicators */}
        <div className="mb-6 flex items-center justify-center gap-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium ${
                  step >= s
                    ? "bg-[#1FAA59] text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {s}
              </div>
              {s < 3 && (
                <div
                  className={`h-0.5 w-8 ${step > s ? "bg-[#1FAA59]" : "bg-gray-200"}`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Email */}
        {step === 1 && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#1FAA59] focus:ring-2 focus:ring-[#1FAA59]/20"
              />
            </div>
            <Button type="submit" loading={loading} className="w-full">
              Send Verification Code
            </Button>
          </form>
        )}

        {/* Step 2: OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <button
              type="button"
              onClick={() => { setStep(1); setOtp(""); setError(""); }}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Change email
            </button>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              required
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-center text-2xl font-mono tracking-[0.5em] outline-none focus:border-[#1FAA59] focus:ring-2 focus:ring-[#1FAA59]/20"
            />
            <Button type="submit" loading={loading} className="w-full">
              Verify Code
            </Button>
            <p className="text-center text-xs text-gray-400">
              Didn&apos;t receive it?{" "}
              <button
                type="button"
                onClick={async () => {
                  setLoading(true);
                  setError("");
                  try {
                    const res = await fetch("/api/auth/send-otp", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ email, type: "signup" }),
                    });
                    const data = await res.json();
                    if (!res.ok) setError(data.error || "Failed to resend");
                  } catch {
                    setError("Something went wrong");
                  } finally {
                    setLoading(false);
                  }
                }}
                className="font-medium text-[#1FAA59] hover:underline"
                disabled={loading}
              >
                Resend
              </button>
            </p>
          </form>
        )}

        {/* Step 3: Profile */}
        {step === 3 && (
          <form onSubmit={handleComplete} className="space-y-4">
            <button
              type="button"
              onClick={() => { setStep(2); setError(""); }}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Change OTP
            </button>

            {/* Role selector */}
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1">
              <button
                type="button"
                onClick={() => setRole("CONSUMER")}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-all ${
                  role === "CONSUMER"
                    ? "bg-white text-[#1FAA59] shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <UserCheck className="h-4 w-4" />
                Customer
              </button>
              <button
                type="button"
                onClick={() => setRole("VENDOR")}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-all ${
                  role === "VENDOR"
                    ? "bg-white text-[#1FAA59] shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <Building2 className="h-4 w-4" />
                Vendor
              </button>
            </div>

            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#1FAA59] focus:ring-2 focus:ring-[#1FAA59]/20"
              />
            </div>

            <input
              type="tel"
              placeholder="Phone number (optional)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#1FAA59] focus:ring-2 focus:ring-[#1FAA59]/20"
            />

            {role === "VENDOR" && (
              <input
                type="text"
                placeholder="Business name"
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#1FAA59] focus:ring-2 focus:ring-[#1FAA59]/20"
              />
            )}

            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                placeholder="Create password (min. 6 characters)"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={6}
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#1FAA59] focus:ring-2 focus:ring-[#1FAA59]/20"
              />
            </div>

            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                placeholder="Confirm password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                required
                minLength={6}
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#1FAA59] focus:ring-2 focus:ring-[#1FAA59]/20"
              />
            </div>

            <Button type="submit" loading={loading} className="w-full">
              Create Account
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-[#1FAA59] hover:underline">
            Sign in
          </Link>
        </p>

        {step === 1 && (
          <div className="mt-4 text-center">
            <Link
              href={role === "VENDOR" ? "/signup" : "/signup?role=vendor"}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              {role === "VENDOR" ? "Register as customer" : "Register as vendor"}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1FAA59] border-t-transparent" />
        </div>
      }
    >
      <SignUpForm />
    </Suspense>
  );
}
