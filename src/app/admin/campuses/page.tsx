"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Pencil, X } from "lucide-react";

interface Campus {
  id: string;
  name: string;
  city: string;
  state: string;
  isActive: boolean;
  _count?: { vendors: number };
}

export default function AdminCampuses() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Campus | null>(null);
  const [form, setForm] = useState({ name: "", city: "", state: "" });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && (session?.user as any)?.role !== "ADMIN") router.push("/c");
  }, [status, session, router]);

  const fetchCampuses = () => {
    fetch("/api/campuses")
      .then((r) => r.json())
      .then((data) => Array.isArray(data) && setCampuses(data))
      .catch(console.error);
  };

  useEffect(() => { fetchCampuses(); }, []);

  const resetForm = () => {
    setForm({ name: "", city: "", state: "" });
    setEditing(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editing ? "PATCH" : "POST";
    const url = editing ? `/api/campuses/${editing.id}` : "/api/campuses";
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    resetForm();
    fetchCampuses();
  };

  const toggleActive = async (campus: Campus) => {
    await fetch(`/api/campuses/${campus.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !campus.isActive }),
    });
    fetchCampuses();
  };

  const deleteCampus = async (id: string) => {
    if (!confirm("Delete this campus?")) return;
    await fetch(`/api/campuses/${id}`, { method: "DELETE" });
    fetchCampuses();
  };

  const states = [...new Set(campuses.map((c) => c.state))].sort();

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campuses</h1>
          <p className="mt-1 text-sm text-gray-500">Manage delivery campuses</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add Campus
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">
              {editing ? "Edit Campus" : "Add Campus"}
            </h3>
            <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              label="Campus Name"
              placeholder="e.g. University of Lagos (UNILAG)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="City"
                placeholder="e.g. Lagos"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                required
              />
              <Input
                label="State"
                placeholder="e.g. Lagos"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                required
              />
            </div>
            <Button type="submit" className="w-full">
              {editing ? "Update Campus" : "Add Campus"}
            </Button>
          </form>
        </Card>
      )}

      <div className="space-y-2">
        {states.map((state) => (
          <div key={state}>
            <h3 className="mb-2 text-sm font-medium text-gray-500">{state}</h3>
            <div className="space-y-2">
              {campuses
                .filter((c) => c.state === state)
                .map((campus) => (
                  <div
                    key={campus.id}
                    className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-gray-900">
                          {campus.name}
                        </h4>
                        <Badge variant={campus.isActive ? "success" : "danger"}>
                          {campus.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500">
                        {campus.city}, {campus.state}
                        {campus._count && ` · ${campus._count.vendors} vendors`}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleActive(campus)}
                        className="rounded-lg px-2 py-1 text-xs text-gray-500 hover:bg-gray-50"
                      >
                        {campus.isActive ? "Disable" : "Enable"}
                      </button>
                      <button
                        onClick={() => {
                          setEditing(campus);
                          setForm({ name: campus.name, city: campus.city, state: campus.state });
                          setShowForm(true);
                        }}
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => deleteCampus(campus.id)}
                        className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
        {campuses.length === 0 && (
          <div className="flex flex-col items-center py-12 text-gray-400">
            <p className="text-sm">No campuses yet</p>
          </div>
        )}
      </div>
    </>
  );
}
