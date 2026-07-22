"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { FileUpload } from "@/components/ui/file-upload";
import { formatPrice } from "@/lib/utils";
import { Plus, Pencil, Trash2, X } from "lucide-react";

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image: string | null;
  available: boolean;
}

export default function VendorMenu() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "Main",
    image: "",
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const fetchItems = () => {
    const vendorSection = document.querySelector("[data-vendor-id]");
    fetch("/api/vendors")
      .then((r) => r.json())
      .then((vendors: any[]) => {
        if (vendors.length > 0) {
          const id = (document.querySelector("[data-vendor-id]") as any)?.dataset?.vendorId;
          fetch(`/api/vendors?id=${vendors[0].id}`)
            .then((r) => r.json())
            .then((vendor) => setItems(vendor.menuItems || []))
            .catch(console.error);
        }
      })
      .catch(console.error);
  };

  const loadVendorMenu = async () => {
    try {
      const res = await fetch("/api/vendors?mine=true");
      const data = await res.json();
      if (data.menuItems) {
        setItems(data.menuItems);
      }
    } catch {
      const res = await fetch("/api/vendors");
      const vendors = await res.json();
      if (vendors.length > 0) {
        const vRes = await fetch(`/api/vendors?id=${vendors[0].id}`);
        const vData = await vRes.json();
        setItems(vData.menuItems || []);
      }
    }
  };

  useEffect(() => {
    loadVendorMenu();
  }, []);

  const resetForm = () => {
    setForm({ name: "", description: "", price: "", category: "Main", image: "" });
    setEditing(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editing ? "PUT" : "POST";
    const body = editing
      ? { ...form, id: editing.id, price: parseFloat(form.price) }
      : { ...form, price: parseFloat(form.price) };

    await fetch("/api/menu-items", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    resetForm();
    loadVendorMenu();
  };

  const deleteItem = async (id: string) => {
    await fetch("/api/menu-items", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadVendorMenu();
  };

  const toggleAvailability = async (item: MenuItem) => {
    await fetch("/api/menu-items", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, available: !item.available }),
    });
    loadVendorMenu();
  };

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Menu</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your menu items</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add Item
        </Button>
      </div>

      {showForm && (
        <div className="mb-6 rounded-xl border border-gray-100 bg-white p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">
              {editing ? "Edit Item" : "Add Menu Item"}
            </h3>
            <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              label="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Description
              </label>
              <textarea
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Price (₦)"
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Category
                </label>
                <select
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option>Main</option>
                  <option>Small Chops</option>
                  <option>Drinks</option>
                  <option>Desserts</option>
                  <option>Specials</option>
                </select>
              </div>
            </div>
            <FileUpload
              endpoint="menuImage"
              currentImage={form.image}
              onUploadComplete={(url) => setForm({ ...form, image: url })}
              onRemove={() => setForm({ ...form, image: "" })}
              label="Food Image"
            />
            <Button type="submit" className="w-full">
              {editing ? "Update Item" : "Add Item"}
            </Button>
          </form>
        </div>
      )}

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-3"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-gray-900">{item.name}</h4>
                <Badge variant={item.available ? "success" : "danger"}>
                  {item.available ? "Available" : "Unavailable"}
                </Badge>
              </div>
              <p className="text-xs text-gray-500">{item.category}</p>
              <p className="text-sm font-bold text-[#1FAA59]">{formatPrice(item.price)}</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => toggleAvailability(item)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-50"
                title="Toggle availability"
              >
                <Badge variant={item.available ? "success" : "danger"} className="text-[10px]">
                  {item.available ? "ON" : "OFF"}
                </Badge>
              </button>
              <button
                onClick={() => {
                  setEditing(item);
                  setForm({
                    name: item.name,
                    description: item.description || "",
                    price: item.price.toString(),
                    category: item.category,
                    image: item.image || "",
                  });
                  setShowForm(true);
                }}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-50"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                onClick={() => deleteItem(item.id)}
                className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-[#DC2626]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 && !showForm && (
          <div className="flex flex-col items-center py-12 text-gray-400">
            <p className="text-sm">No menu items yet</p>
            <Button
              variant="outline"
              className="mt-3"
              onClick={() => setShowForm(true)}
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Add your first item
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
