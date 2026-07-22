import { create } from "zustand";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string | null;
  vendorId: string;
  vendorName: string;
  specialInstructions?: string;
}

interface CartStore {
  items: CartItem[];
  vendorId: string | null;
  vendorName: string | null;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  setSpecialInstructions: (id: string, instructions: string) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  vendorId: null,
  vendorName: null,

  addItem: (item) => {
    const state = get();
    if (state.vendorId && state.vendorId !== item.vendorId) return;
    const existing = state.items.find((i) => i.id === item.id);
    if (existing) {
      set({
        items: state.items.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        ),
      });
    } else {
      set({
        items: [...state.items, { ...item, quantity: 1 }],
        vendorId: item.vendorId,
        vendorName: item.vendorName,
      });
    }
  },

  removeItem: (id) => {
    const state = get();
    const newItems = state.items.filter((i) => i.id !== id);
    set({
      items: newItems,
      vendorId: newItems.length === 0 ? null : state.vendorId,
      vendorName: newItems.length === 0 ? null : state.vendorName,
    });
  },

  updateQuantity: (id, quantity) => {
    if (quantity <= 0) {
      get().removeItem(id);
      return;
    }
    set({
      items: get().items.map((i) =>
        i.id === id ? { ...i, quantity } : i
      ),
    });
  },

  setSpecialInstructions: (id, instructions) => {
    set({
      items: get().items.map((i) =>
        i.id === id ? { ...i, specialInstructions: instructions } : i
      ),
    });
  },

  clearCart: () => set({ items: [], vendorId: null, vendorName: null }),

  totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
  totalPrice: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
}));
