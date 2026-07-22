"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle, XCircle } from "lucide-react";

interface Vendor {
  id: string;
  businessName: string;
  verificationStatus: string;
  verificationName: string | null;
  verificationReg: string | null;
  verificationDoc: string | null;
  verifiedAt: string | null;
  owner: { name: string; email: string };
}

const statusBadge: Record<string, { label: string; variant: "warning" | "success" | "danger" | "info" }> = {
  NONE: { label: "Not Applied", variant: "info" },
  PENDING: { label: "Pending Review", variant: "warning" },
  VERIFIED: { label: "Verified", variant: "success" },
  REJECTED: { label: "Rejected", variant: "danger" },
};

export default function AdminVerification() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && (session?.user as any)?.role !== "ADMIN") router.push("/c");
  }, [status, session, router]);

  const fetchVendors = () => {
    fetch(`/api/admin/verification?status=${filter}`)
      .then((r) => r.json())
      .then((data) => Array.isArray(data) && setVendors(data))
      .catch(console.error);
  };

  useEffect(() => { fetchVendors(); }, [filter]);

  const handleAction = async (vendorId: string, action: "VERIFIED" | "REJECTED") => {
    await fetch("/api/admin/verification", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vendorId, status: action }),
    });
    fetchVendors();
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Vendor Verification</h1>
        <p className="mt-1 text-sm text-gray-500">Review and approve vendor applications</p>
      </div>

      <div className="mb-4 flex gap-2">
        {["ALL", "PENDING", "VERIFIED", "REJECTED"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
              filter === f
                ? "bg-[#1FAA59] text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {vendors.map((vendor) => {
          const badge = statusBadge[vendor.verificationStatus] || statusBadge.NONE;
          return (
            <Card key={vendor.id}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-gray-900">
                      {vendor.businessName}
                    </h4>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </div>
                  <p className="text-xs text-gray-500">{vendor.owner.name} · {vendor.owner.email}</p>
                </div>
              </div>

              {vendor.verificationName && (
                <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm space-y-1">
                  <p><span className="text-gray-500">Registered Name:</span> {vendor.verificationName}</p>
                  {vendor.verificationReg && (
                    <p><span className="text-gray-500">Registration No:</span> {vendor.verificationReg}</p>
                  )}
                  {vendor.verificationDoc && (
                    <p><span className="text-gray-500">Document:</span> <a href={vendor.verificationDoc} target="_blank" className="text-[#1FAA59] underline">View</a></p>
                  )}
                </div>
              )}

              {vendor.verificationStatus === "PENDING" && (
                <div className="mt-3 flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleAction(vendor.id, "VERIFIED")}
                    className="bg-[#22C55E] hover:bg-[#16A34A]"
                  >
                    <CheckCircle className="mr-1 h-4 w-4" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleAction(vendor.id, "REJECTED")}
                  >
                    <XCircle className="mr-1 h-4 w-4" />
                    Reject
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
        {vendors.length === 0 && (
          <div className="flex flex-col items-center py-12 text-gray-400">
            <Shield className="mb-2 h-8 w-8" />
            <p className="text-sm">No vendors matching this filter</p>
          </div>
        )}
      </div>
    </>
  );
}
