import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, Product } from '../types';
import { calculateCartTotals, getDiscountedPrice } from '../utils/cart';

const CART_STORAGE_KEY = 'kova_shopping_cart_v1';

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (product: Product, quantity?: number) => { ok: boolean; message?: string };
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  rawSubtotal: number;
  savings: number;
  shippingFee: number;
  tax: number;
  total: number;
  freeShippingRemaining: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function loadStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item?.productId) &&
        typeof item.quantity === 'number' &&
        item.quantity >= 1 &&
        typeof item.finalUnitPrice === 'number'
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadStoredCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    const safeQty = Math.floor(Number(quantity));
    if (!Number.isFinite(safeQty) || safeQty < 1) {
      return { ok: false, message: 'Please enter a valid quantity.' };
    }
    if (product.stock <= 0) {
      return { ok: false, message: `${product.name} is currently out of stock.` };
    }

    let result: { ok: boolean; message?: string } = { ok: true };

    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id);
      const finalUnitPrice = getDiscountedPrice(product.price, product.discount);

      if (idx >= 0) {
        const current = prev[idx];
        const nextQty = current.quantity + safeQty;
        if (nextQty > product.stock) {
          result = {
            ok: false,
            message: `Only ${product.stock} unit(s) available in stock.`,
          };
          const capped = [...prev];
          capped[idx] = { ...current, stock: product.stock, quantity: product.stock };
          return capped;
        }
        const updated = [...prev];
        updated[idx] = {
          ...current,
          unitPrice: product.price,
          discount: product.discount,
          finalUnitPrice,
          stock: product.stock,
          quantity: nextQty,
        };
        return updated;
      }

      if (safeQty > product.stock) {
        result = {
          ok: false,
          message: `Only ${product.stock} unit(s) available in stock.`,
        };
        return prev;
      }

      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          image: product.image,
          unitPrice: product.price,
          discount: product.discount,
          finalUnitPrice,
          stock: product.stock,
          quantity: safeQty,
        },
      ];
    });

    if (result.ok) {
      setIsDrawerOpen(true);
    }
    return result;
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const safeQty = Math.floor(Number(quantity));
    if (!Number.isFinite(safeQty)) return;

    setItems((prev) => {
      if (safeQty <= 0) {
        return prev.filter((item) => item.productId !== productId);
      }
      return prev.map((item) => {
        if (item.productId !== productId) return item;
        const clamped = Math.min(Math.max(1, safeQty), item.stock || safeQty);
        return { ...item, quantity: clamped };
      });
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => calculateCartTotals(items), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      ...totals,
    }),
    [
      items,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      totals,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}

