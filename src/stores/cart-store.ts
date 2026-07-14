import { create } from 'zustand';
import type { Product, CartItem, SelectedOption } from '@/types';

interface CartState {
  items: CartItem[];
  tableId: number | null;

  setTable: (tableId: number) => void;
  addItem: (product: Product, quantity?: number, note?: string, options?: SelectedOption[]) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  updateNote: (productId: number, note: string) => void;
  clearCart: () => void;

  // Computed
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  tableId: null,

  setTable: (tableId) => set({ tableId }),

  addItem: (product, quantity = 1, note, options) => {
    set((state) => {
      const existing = state.items.find((i) => i.product.id === product.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.product.id === product.id
              ? { ...i, quantity: i.quantity + quantity }
              : i
          ),
        };
      }
      return {
        items: [...state.items, { product, quantity, note, selectedOptions: options }],
      };
    });
  },

  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((i) => i.product.id !== productId),
    }));
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    set((state) => ({
      items: state.items.map((i) =>
        i.product.id === productId ? { ...i, quantity } : i
      ),
    }));
  },

  updateNote: (productId, note) => {
    set((state) => ({
      items: state.items.map((i) =>
        i.product.id === productId ? { ...i, note } : i
      ),
    }));
  },

  clearCart: () => set({ items: [] }),

  getTotal: () => {
    return get().items.reduce((sum, item) => {
      const optionsPrice = item.selectedOptions?.reduce((s, o) => s + o.price, 0) ?? 0;
      return sum + (item.product.price + optionsPrice) * item.quantity;
    }, 0);
  },

  getItemCount: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
