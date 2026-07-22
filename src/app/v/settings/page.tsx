"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { FileUpload } from "@/components/ui/file-upload";

interface Campus {
  id: string;
  name: string;
  city: string;
  state: string;
}

export default function VendorSettings() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [form, setForm] = useState({
    businessName: "",
    description: "",
    address: "",
    deliveryFee: 0,
    deliveryRadius: 0,
    minOrder: 0,
    isOpen: true,
    image: "",
  });
  const [allCampuses, setAllCampuses] = useState<Campus[]>([]);
  const [selectedCampusIds, setSelectedCampusIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    fetch("/api/vendors?mine=true")
      .then((r) => r.json())
      .then((v) => {
        if (v.businessName) {
          setForm({
            businessName: v.businessName || "",
            description: v.description || "",
            address: v.address || "",
            deliveryFee: v.deliveryFee || 0,
            deliveryRadius: v.deliveryRadius || 0,
            minOrder: v.minOrder || 0,
            isOpen: v.isOpen ?? true,
            image: v.image || "",
          });
        }
      })
      .catch(console.error);

    fetch("/api/campuses?all=true")
      .then((r) => r.json())
      .then((data) => Array.isArray(data) && setAllCampuses(data))
      .catch(console.error);

    fetch("/api/vendor-campuses")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setSelectedCampusIds(data.map((c: Campus) => c.id));
        }
      })
      .catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const [vendorRes, campusRes] = await Promise.all([
        fetch("/api/vendors", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }),
        fetch("/api/vendor-campuses", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ campusIds: selectedCampusIds }),
        }),
      ]);
      if (vendorRes.ok && campusRes.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const toggleCampus = (campusId: string) => {
    setSelectedCampusIds((prev) =>
      prev.includes(campusId)
        ? prev.filter((id) => id !== campusId)
        : [...prev, campusId]
    );
  };

  const states = [...new Set(allCampuses.map((c) => c.state))].sort();

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your store</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <h3 className="mb-4 font-semibold text-gray-900">Store Details</h3>
          <div className="space-y-4">
            <Input
              label="Business Name"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Description
              </label>
              <textarea
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <Input
              label="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              required
            />
            <FileUpload
              endpoint="vendorImage"
              currentImage={form.image}
              onUploadComplete={(url) => setForm({ ...form, image: url })}
              onRemove={() => setForm({ ...form, image: "" })}
              label="Store Image"
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Delivery Fee (₦)"
                type="number"
                value={form.deliveryFee}
                onChange={(e) =>
                  setForm({ ...form, deliveryFee: parseFloat(e.target.value) || 0 })
                }
              />
              <Input
                label="Minimum Order (₦)"
                type="number"
                value={form.minOrder}
                onChange={(e) =>
                  setForm({ ...form, minOrder: parseFloat(e.target.value) || 0 })
                }
              />
            </div>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={form.isOpen}
                onChange={(e) => setForm({ ...form, isOpen: e.target.checked })}
                className="h-5 w-5 rounded border-gray-300 text-[#1FAA59] focus:ring-[#1FAA59]"
              />
              <span className="text-sm font-medium text-gray-700">Store is open</span>
            </label>
          </div>
        </Card>

        <Card>
          <div className="mb-4">
            <h3 className="font-semibold text-gray-900">Delivery Campuses</h3>
            <p className="text-xs text-gray-500">Select the campuses you deliver to</p>
          </div>
          <div className="space-y-4">
            {selectedCampusIds.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {allCampuses
                  .filter((c) => selectedCampusIds.includes(c.id))
                  .map((c) => (
                  <span
                    key={c.id}
                    className="inline-flex cursor-pointer items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 hover:bg-red-100 hover:text-red-700"
                    onClick={() => toggleCampus(c.id)}
                  >
                    {c.name} ×
                  </span>
                  ))}
              </div>
            )}
            {states.map((state) => (
              <div key={state}>
                <p className="mb-2 text-xs font-medium text-gray-500 uppercase">{state}</p>
                <div className="flex flex-wrap gap-2">
                  {allCampuses
                    .filter((c) => c.state === state)
                    .map((campus) => (
                      <button
                        key={campus.id}
                        type="button"
                        onClick={() => toggleCampus(campus.id)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          selectedCampusIds.includes(campus.id)
                            ? "border-[#1FAA59] bg-[#1FAA59]/10 text-[#1FAA59]"
                            : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                        }`}
                      >
                        {campus.name}
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Button type="submit" loading={saving} className="w-full">
          {saved ? "Saved!" : "Save Settings"}
        </Button>
      </form>
    </>
  );
}
