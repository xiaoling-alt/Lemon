import { create } from 'zustand';
import {
  CartItemPayload,
  addCartItem,
  fetchCartItems,
  removeCartItem,
  updateCartItemQuantity,
} from '@/lib/api';

type CartState = {
  items: CartItemPayload[];
  loading: boolean;
  error: string;
  resetCart: () => void;
  loadCart: () => Promise<void>;
  addItem: (skuId: number, quantity?: number) => Promise<void>;
  setLineQuantity: (cartLineId: number, quantity: number) => Promise<void>;
  removeLine: (cartLineId: number) => Promise<void>;
  removeLines: (cartLineIds: number[]) => Promise<void>;
};

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  loading: false,
  error: '',
  resetCart: () => set({ items: [], error: '' }),
  loadCart: async () => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('lemon_token');
    if (!token) {
      set({ items: [], error: '', loading: false });
      return;
    }
    set({ loading: true, error: '' });
    try {
      const items = await fetchCartItems();
      set({ items, loading: false });
    } catch (e) {
      set({
        items: [],
        loading: false,
        error: e instanceof Error ? e.message : '购物车加载失败',
      });
    }
  },
  addItem: async (skuId, quantity = 1) => {
    await addCartItem(skuId, quantity);
    await get().loadCart();
  },
  setLineQuantity: async (cartLineId, quantity) => {
    await updateCartItemQuantity(cartLineId, quantity);
    await get().loadCart();
  },
  removeLine: async (cartLineId) => {
    await removeCartItem(cartLineId);
    await get().loadCart();
  },
  removeLines: async (cartLineIds) => {
    if (!cartLineIds.length) return;
    await Promise.all(cartLineIds.map((id) => removeCartItem(id)));
    await get().loadCart();
  },
}));

export function selectCartItemCount(state: CartState) {
  return state.items.reduce((sum, item) => sum + item.quantity, 0);
}
