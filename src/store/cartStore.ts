import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    price: number;
    image_url?: string;
    description?: string;
  };
}

interface CartState {
  items: CartItem[];
  total: number;
  itemsCount: number;
  addItem: (item: CartItem) => void;
  updateQuantity: (itemId: number, quantity: number) => void;
  removeItem: (itemId: number) => void;
  clearCart: () => void;
  setCart: (items: CartItem[], total: number, itemsCount: number) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      total: 0,
      itemsCount: 0,
      addItem: (item: CartItem) => {
        const { items } = get();
        const existingItem = items.find(i => i.product_id === item.product_id);
        
        if (existingItem) {
          set({
            items: items.map(i => 
              i.product_id === item.product_id 
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            )
          });
        } else {
          set({ items: [...items, item] });
        }
      },
      updateQuantity: (itemId: number, quantity: number) => {
        const { items } = get();
        if (quantity <= 0) {
          set({ items: items.filter(i => i.id !== itemId) });
        } else {
          set({
            items: items.map(i => 
              i.id === itemId ? { ...i, quantity } : i
            )
          });
        }
      },
      removeItem: (itemId: number) => {
        const { items } = get();
        set({ items: items.filter(i => i.id !== itemId) });
      },
      clearCart: () => set({ items: [], total: 0, itemsCount: 0 }),
      setCart: (items: CartItem[], total: number, itemsCount: number) => 
        set({ items, total, itemsCount }),
    }),
    {
      name: 'cart-storage',
    }
  )
);
