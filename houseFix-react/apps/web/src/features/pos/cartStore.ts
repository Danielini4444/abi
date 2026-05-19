import { create } from 'zustand';
import type { PosProduct } from '@housefix/schema';

type CartLine = { product: PosProduct; quantity: number };

type CartState = {
  lines: CartLine[];
  add: (p: PosProduct) => void;
  remove: (id: number) => void;
  clear: () => void;
  totalItems: () => number;
  totalAmount: () => number;
};

export const useCart = create<CartState>((set, get) => ({
  lines: [],
  add: (p) => set((s) => {
    const existing = s.lines.find((l) => l.product.id === p.id);
    if (existing) {
      if (existing.quantity >= p.quantity) return s;
      return { lines: s.lines.map((l) => l.product.id === p.id ? { ...l, quantity: l.quantity + 1 } : l) };
    }
    return { lines: [...s.lines, { product: p, quantity: 1 }] };
  }),
  remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.product.id !== id) })),
  clear: () => set({ lines: [] }),
  totalItems: () => get().lines.reduce((acc, l) => acc + l.quantity, 0),
  totalAmount: () => get().lines.reduce((acc, l) => acc + Number(l.product.price) * l.quantity, 0),
}));
