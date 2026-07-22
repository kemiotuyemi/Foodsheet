"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Save, Globe } from "lucide-react";

interface Setting {
  key: string;
  value: string;
}

export default function AppManagement() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && (session?.user as any)?.role !== "ADMIN") {
      router.push("/c");
    }
  }, [status, session, router]);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then(setSettings)
      .catch(console.error);
  }, []);

  const updateSetting = async (key: string, value: string) => {
    await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      for (const [key, value] of Object.entries(settings)) {
        await updateSetting(key, value);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const addSetting = async () => {
    if (!newKey.trim()) return;
    setSettings((prev) => ({ ...prev, [newKey]: newValue }));
    await updateSetting(newKey, newValue);
    setNewKey("");
    setNewValue("");
  };

  const removeSetting = async (key: string) => {
    const newSettings = { ...settings };
    delete newSettings[key];
    setSettings(newSettings);
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">App Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Configure platform settings
        </p>
      </div>

      <Card className="mb-6">
        <h3 className="mb-4 font-semibold text-gray-900">Platform Settings</h3>
        <div className="space-y-3">
          {Object.entries(settings).map(([key, value]) => (
            <div key={key} className="flex items-center gap-3">
              <div className="min-w-[150px]">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {key.replace(/_/g, " ")}
                </label>
              </div>
              <input
                className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-[#1FAA59] focus:outline-none"
                value={value}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, [key]: e.target.value }))
                }
              />
              <button
                onClick={() => removeSetting(key)}
                className="text-xs text-[#DC2626] hover:underline"
              >
                Remove
              </button>
            </div>
          ))}

          {Object.keys(settings).length === 0 && (
            <p className="text-sm text-gray-400">No settings configured yet</p>
          )}
        </div>

        <div className="mt-6 border-t border-gray-100 pt-4">
          <h4 className="mb-3 text-sm font-medium text-gray-700">Add New Setting</h4>
          <div className="flex items-end gap-3">
            <Input
              label="Key"
              placeholder="setting_key"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
            />
            <Input
              label="Value"
              placeholder="Setting value"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
            />
            <Button onClick={addSetting} size="sm" className="mb-0.5">
              Add
            </Button>
          </div>
        </div>

        <Button
          onClick={handleSave}
          loading={saving}
          className="mt-6 w-full"
        >
          <Save className="mr-1.5 h-4 w-4" />
          {saved ? "Saved!" : "Save All Settings"}
        </Button>
      </Card>

      <Card>
        <h3 className="mb-4 font-semibold text-gray-900">App Information</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Version</span>
            <span className="font-medium">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Environment</span>
            <span className="font-medium">Development</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Commission Rate</span>
            <span className="font-medium">10%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Default Currency</span>
            <span className="font-medium">NGN (₦)</span>
          </div>
        </div>
      </Card>
    </>
  );
}
