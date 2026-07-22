"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { FileUpload } from "@/components/ui/file-upload";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle, Clock, XCircle } from "lucide-react";

const statusConfig: Record<string, { label: string; variant: "warning" | "success" | "danger" | "info"; icon: typeof Shield; message: string }> = {
  NONE: {
    label: "Not Applied",
    variant: "info",
    icon: Shield,
    message: "Submit your business details to get verified. Verified vendors get a trust badge on their profile.",
  },
  PENDING: {
    label: "Under Review",
    variant: "warning",
    icon: Clock,
    message: "Your verification is being reviewed by our team. This usually takes 1-2 business days.",
  },
  VERIFIED: {
    label: "Verified",
    variant: "success",
    icon: CheckCircle,
    message: "Your business has been verified! You now have a trust badge on your profile.",
  },
  REJECTED: {
    label: "Rejected",
    variant: "danger",
    icon: XCircle,
    message: "Your verification was rejected. Please review the feedback and reapply.",
  },
};

export default function VendorVerification() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [vendor, setVendor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    verificationName: "",
    verificationReg: "",
    verificationDoc: "",
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    fetch("/api/vendors?mine=true")
      .then((r) => r.json())
      .then((data) => {
        setVendor(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch("/api/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setSuccess(true);
      setVendor({ ...vendor, verificationStatus: "PENDING" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1FAA59] border-t-transparent" />
      </div>
    );
  }

  const statusInfo = statusConfig[vendor?.verificationStatus || "NONE"];
  const StatusIcon = statusInfo.icon;

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Verification</h1>
        <p className="mt-1 text-sm text-gray-500">Get your business verified</p>
      </div>

      <Card className="mb-6">
        <div className="flex items-center gap-3">
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${
            vendor?.verificationStatus === "VERIFIED"
              ? "bg-green-100"
              : vendor?.verificationStatus === "PENDING"
              ? "bg-orange-100"
              : vendor?.verificationStatus === "REJECTED"
              ? "bg-red-100"
              : "bg-gray-100"
          }`}>
            <StatusIcon className={`h-6 w-6 ${
              vendor?.verificationStatus === "VERIFIED"
                ? "text-green-600"
                : vendor?.verificationStatus === "PENDING"
                ? "text-orange-600"
                : vendor?.verificationStatus === "REJECTED"
                ? "text-red-600"
                : "text-gray-400"
            }`} />
          </div>
          <div>
            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
            <p className="mt-1 text-sm text-gray-500">{statusInfo.message}</p>
          </div>
        </div>
      </Card>

      {(vendor?.verificationStatus === "NONE" || vendor?.verificationStatus === "REJECTED") && (
        <Card>
          <h3 className="mb-4 font-semibold text-gray-900">Business Verification</h3>
          {success && (
            <div className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
              Verification submitted! We&apos;ll review it shortly.
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Registered Business Name"
              placeholder="e.g. Mama Put Kitchen Limited"
              value={form.verificationName}
              onChange={(e) => setForm({ ...form, verificationName: e.target.value })}
              required
            />
            <Input
              label="Business Registration Number (RC/BN)"
              placeholder="e.g. RC 1234567"
              value={form.verificationReg}
              onChange={(e) => setForm({ ...form, verificationReg: e.target.value })}
            />
            <FileUpload
              endpoint="verificationDoc"
              currentImage={form.verificationDoc}
              onUploadComplete={(url) => setForm({ ...form, verificationDoc: url })}
              onRemove={() => setForm({ ...form, verificationDoc: "" })}
              label="Upload Business Document"
            />
            <p className="text-xs text-gray-400">
              Upload your CAC certificate, business license, or any official document.
            </p>
            <Button type="submit" loading={submitting} className="w-full">
              Submit for Verification
            </Button>
          </form>
        </Card>
      )}

      {vendor?.verificationStatus === "PENDING" && (
        <Card>
          <div className="text-center py-4">
            <Clock className="mx-auto h-8 w-8 text-orange-400" />
            <p className="mt-2 text-sm text-gray-600">Verification under review</p>
            <p className="text-xs text-gray-400">We&apos;ll notify you once a decision is made</p>
          </div>
        </Card>
      )}

      {vendor?.verificationStatus === "VERIFIED" && (
        <Card>
          <div className="text-center py-4">
            <CheckCircle className="mx-auto h-8 w-8 text-green-500" />
            <p className="mt-2 text-sm font-medium text-gray-900">Your business is verified!</p>
            <p className="text-xs text-gray-400">
              Verified on {vendor.verifiedAt ? new Date(vendor.verifiedAt).toLocaleDateString() : "N/A"}
            </p>
          </div>
        </Card>
      )}
    </>
  );
}
