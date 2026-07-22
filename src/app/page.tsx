"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, ShoppingBag, Clock, Shield, MapPin, ChevronDown } from "lucide-react";
import { useCampusStore } from "@/store/campus";

interface Campus {
  id: string;
  name: string;
  city: string;
  state: string;
}

export default function LandingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const role = (session?.user as any)?.role;
  const { campus, setCampus } = useCampusStore();
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    fetch("/api/campuses?all=true")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setCampuses(data);
      })
      .catch(console.error);
  }, []);

  const handleCampusSelect = (c: Campus) => {
    setCampus(c);
    setShowDropdown(false);
    if (session) {
      router.push("/c");
    }
  };

  const states = [...new Set(campuses.map((c) => c.state))].sort();

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="Foodsheet" className="h-9 w-9" />
            <span className="text-lg font-bold text-gray-900">Foodsheet</span>
          </div>
          <div className="flex items-center gap-3">
            {session ? (
              <>
                {role === "CONSUMER" && (
                  <Link
                    href="/c"
                    className="rounded-xl bg-[#1FAA59] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1A8F4A]"
                  >
                    Start Ordering
                  </Link>
                )}
                {role === "VENDOR" && (
                  <Link
                    href="/v"
                    className="rounded-xl bg-[#1FAA59] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1A8F4A]"
                  >
                    Dashboard
                  </Link>
                )}
                {role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="rounded-xl bg-[#1FAA59] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1A8F4A]"
                  >
                    Admin
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-gray-600 hover:text-gray-900"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="rounded-xl bg-[#1FAA59] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1A8F4A]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 py-12">
          {/* Campus Selector */}
          <div className="mb-12 mx-auto max-w-lg">
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3.5 text-left shadow-sm transition-all hover:border-[#1FAA59] hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1FAA59]/10">
                    <MapPin className="h-5 w-5 text-[#1FAA59]" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Delivering to</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {campus ? campus.name : "Select your campus"}
                    </p>
                  </div>
                </div>
                <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform ${showDropdown ? "rotate-180" : ""}`} />
              </button>

              {showDropdown && (
                <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[60vh] overflow-y-auto rounded-2xl border border-gray-100 bg-white shadow-xl">
                  {states.map((state) => (
                    <div key={state}>
                      <div className="sticky top-0 bg-gray-50 px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {state}
                      </div>
                      {campuses
                        .filter((c) => c.state === state)
                        .map((c) => (
                          <button
                            key={c.id}
                            onClick={() => handleCampusSelect(c)}
                            className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 ${
                              campus?.id === c.id ? "bg-[#1FAA59]/5" : ""
                            }`}
                          >
                            <MapPin className={`h-4 w-4 ${
                              campus?.id === c.id ? "text-[#1FAA59]" : "text-gray-300"
                            }`} />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{c.name}</p>
                              <p className="text-xs text-gray-500">{c.city}</p>
                            </div>
                          </button>
                        ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <h1 className="text-4xl font-bold leading-tight text-gray-900 md:text-5xl">
                Your favorite food,
                <span className="text-[#1FAA59]"> delivered to campus</span>
              </h1>
              <p className="mt-4 text-lg text-gray-500">
                Discover nearby vendors, order your favorite meals, and get
                delivery to your campus in minutes. Foodsheet connects you with
                the best local food vendors.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {session ? (
                  <Link
                    href="/c"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1FAA59] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1A8F4A]"
                  >
                    Order Now
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/signup"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#1FAA59] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#1A8F4A]"
                    >
                      Get Started
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-2 rounded-xl border-2 border-gray-200 px-6 py-3 text-sm font-medium text-gray-700 transition-colors hover:border-gray-300"
                    >
                      Sign In
                    </Link>
                  </>
                )}
              </div>
            </div>
            <div className="relative hidden lg:block">
              <div className="aspect-square rounded-3xl bg-gradient-to-br from-[#1FAA59]/20 to-[#1FAA59]/5 p-8">
                <div className="grid h-full grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white p-4 shadow-sm">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1FAA59]/10">
                      <Search className="h-6 w-6 text-[#1FAA59]" />
                    </div>
                    <p className="mt-3 text-sm font-medium">Browse menus</p>
                  </div>
                  <div className="mt-8 rounded-2xl bg-white p-4 shadow-sm">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF8C42]/10">
                      <ShoppingBag className="h-6 w-6 text-[#FF8C42]" />
                    </div>
                    <p className="mt-3 text-sm font-medium">Order easily</p>
                  </div>
                  <div className="rounded-2xl bg-white p-4 shadow-sm">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
                      <Clock className="h-6 w-6 text-blue-600" />
                    </div>
                    <p className="mt-3 text-sm font-medium">Fast delivery</p>
                  </div>
                  <div className="mt-8 rounded-2xl bg-white p-4 shadow-sm">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
                      <Shield className="h-6 w-6 text-purple-600" />
                    </div>
                    <p className="mt-3 text-sm font-medium">Secure payment</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-gray-100 bg-white py-16">
          <div className="mx-auto max-w-6xl px-4 text-center">
            <h2 className="text-2xl font-bold text-gray-900">
              Are you a food vendor?
            </h2>
            <p className="mt-2 text-gray-500">
              Join Foodsheet and reach more customers today.
            </p>
            <Link
              href="/register?role=vendor"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border-2 border-[#1FAA59] px-6 py-3 text-sm font-medium text-[#1FAA59] transition-colors hover:bg-[#1FAA59]/5"
            >
              Register Your Business
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-100 bg-white py-8">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-gray-400">
          &copy; {new Date().getFullYear()} Foodsheet. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
