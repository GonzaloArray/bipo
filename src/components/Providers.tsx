'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { COMPONENTS_CATALOG, formatARS } from '@/lib/catalog';

export interface CartItem {
  id: string;
  name: string;
  meta?: string;
  price: number;
  qty: number;
}

type Theme = 'light' | 'dark';

interface AppContextValue {
  theme: Theme;
  toggleTheme: () => void;
  cart: CartItem[];
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, 'qty'>) => void;
  updateQty: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  loadCoreKit: () => void;
  totals: {
    subtotal: number;
    discount: number;
    total: number;
    hasFullCore: boolean;
    freeShip: boolean;
    count: number;
  };
  whatsappMessage: string;
  toast: string | null;
  notify: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const CART_KEY = 'bipo_next_cart_v1';
const THEME_KEY = 'bipo_next_theme_v1';

export function Providers({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      const nextTheme: Theme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : 'light';
      setTheme(nextTheme);
      document.documentElement.dataset.theme = nextTheme;

      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as CartItem[];
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // ignore storage failures
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
  }, [theme, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart, hydrated]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const addItem = useCallback(
    (item: Omit<CartItem, 'qty'>) => {
      setCart((prev) => {
        const idx = prev.findIndex((x) => x.id === item.id);
        if (idx >= 0) {
          return prev.map((x, i) => (i === idx ? { ...x, qty: x.qty + 1 } : x));
        }
        return [...prev, { ...item, qty: 1 }];
      });
      notify(`Agregado: ${item.name}`);
    },
    [notify],
  );

  const updateQty = useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((x) => (x.id === id ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0),
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setCart((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    try {
      localStorage.removeItem(CART_KEY);
    } catch {}
  }, []);

  const loadCoreKit = useCallback(() => {
    setCart((prev) => {
      const next = [...prev];
      COMPONENTS_CATALOG.filter((c) => c.coreKit).forEach((item) => {
        if (!next.some((x) => x.id === item.id)) {
          next.push({ id: item.id, name: item.name, price: item.price, qty: 1 });
        }
      });
      return next;
    });
    notify('Kit de 6 piezas cargado con 10% OFF');
    setCartOpen(true);
  }, [notify]);

  const totals = useMemo(() => {
    const subtotal = cart.reduce((s, it) => s + it.price * it.qty, 0);
    const coreSet = new Set(COMPONENTS_CATALOG.filter((c) => c.coreKit).map((c) => c.id));
    const hasFullCore = Array.from(coreSet).every((id) => cart.some((x) => x.id === id));
    const coreSubtotal = cart
      .filter((it) => coreSet.has(it.id))
      .reduce((s, it) => s + it.price * it.qty, 0);
    const discount = hasFullCore ? Math.round(coreSubtotal * 0.1) : 0;
    const total = subtotal - discount;
    const freeShip = total >= 60000;
    const count = cart.reduce((s, it) => s + it.qty, 0);
    return { subtotal, discount, total, hasFullCore, freeShip, count };
  }, [cart]);

  const whatsappMessage = useMemo(() => {
    const lines = [
      'Hola Bipo Industria Argentina! Quiero confirmar mi pedido:',
      ...cart.map(
        (it) =>
          `• ${it.qty}x ${it.name}${it.meta ? ` (${it.meta})` : ''} — ${formatARS(it.price * it.qty)}`,
      ),
      totals.discount > 0 ? `• Descuento Kit 6 piezas (-10%): -${formatARS(totals.discount)}` : null,
      `• Envío: ${totals.freeShip ? 'Bonificado (supera $60.000)' : 'A coordinar (Correo Argentino / Andreani)'}`,
      `• Total: ${formatARS(totals.total)} ARS`,
    ].filter(Boolean);
    return lines.join('\n');
  }, [cart, totals]);

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      toggleTheme,
      cart,
      cartOpen,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      addItem,
      updateQty,
      removeItem,
      clearCart,
      loadCoreKit,
      totals,
      whatsappMessage,
      toast,
      notify,
    }),
    [theme, toggleTheme, cart, cartOpen, addItem, updateQty, removeItem, clearCart, loadCoreKit, totals, whatsappMessage, toast, notify],
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-lg"
          style={{ background: 'var(--fg)', color: 'var(--bg)' }}
        >
          {toast}
        </div>
      ) : null}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within Providers');
  return ctx;
}
