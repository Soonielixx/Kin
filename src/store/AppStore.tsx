import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AppState, MedicalNotes, Sale, Scan } from '../lib/types';
import { STORAGE_KEY, loadState, parseState, resetState, saveState } from '../lib/storage';
import { isoDay, uid } from '../lib/utils';

export type NewScan = Omit<Scan, 'id' | 'date'>;

interface Store {
  state: AppState;
  saveScan: (scan: NewScan) => void;
  addToCart: (productId: string, qty?: number) => boolean;
  setQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  confirmOrder: (customer: string) => { ok: true; sale: Sale } | { ok: false; error: string };
  updateNotes: (notes: Pick<MedicalNotes, 'diagnosis' | 'treatment'>) => void;
  /** Fija el stock de un producto (≥ 0). Ajusta el carrito si queda por encima del nuevo stock. */
  setStock: (productId: string, stock: number) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());

  // Cambios recibidos de otra pestaña: se aplican sin volver a escribirlos.
  const external = useRef(false);

  useEffect(() => {
    if (external.current) {
      external.current = false;
      return;
    }
    saveState(state);
  }, [state]);

  // Sincronización en tiempo real entre pestañas (p. ej. Admin en una, Cliente en otra).
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      const next = e.newValue ? parseState(e.newValue) : null;
      external.current = true;
      setState(next ?? loadState());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const saveScan = useCallback((scan: NewScan) => {
    setState((s) => {
      const now = new Date();
      const full: Scan = { ...scan, id: uid(), date: now.toISOString() };
      const today = isoDay(now);
      const evo = [...s.evolution];
      const point = { date: today, hydration: scan.hydration, barrier: scan.barrier };
      if (evo.length && evo[evo.length - 1].date === today) evo[evo.length - 1] = point;
      else {
        evo.push(point);
        while (evo.length > 30) evo.shift();
      }
      // La constancia sube un punto con el primer escaneo de cada día.
      const alreadyToday = s.scans[0] && isoDay(new Date(s.scans[0].date)) === today;
      const adherence = Math.min(100, s.adherence + (alreadyToday ? 0 : 1));
      return { ...s, scans: [full, ...s.scans], evolution: evo, adherence };
    });
  }, []);

  const addToCart = useCallback(
    (productId: string, qty = 1) => {
      const product = state.products.find((p) => p.id === productId);
      const inCart = state.cart.find((c) => c.productId === productId)?.qty ?? 0;
      if (!product || inCart + qty > product.stock) return false;
      setState((s) => {
        const exists = s.cart.find((c) => c.productId === productId);
        const cart = exists
          ? s.cart.map((c) => (c.productId === productId ? { ...c, qty: c.qty + qty } : c))
          : [...s.cart, { productId, qty }];
        return { ...s, cart };
      });
      return true;
    },
    [state.products, state.cart],
  );

  const setQty = useCallback((productId: string, qty: number) => {
    setState((s) => {
      const stock = s.products.find((p) => p.id === productId)?.stock ?? 0;
      const q = Math.max(0, Math.min(qty, stock));
      const cart = q === 0 ? s.cart.filter((c) => c.productId !== productId) : s.cart.map((c) => (c.productId === productId ? { ...c, qty: q } : c));
      return { ...s, cart };
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setState((s) => ({ ...s, cart: s.cart.filter((c) => c.productId !== productId) }));
  }, []);

  const confirmOrder = useCallback(
    (customer: string): { ok: true; sale: Sale } | { ok: false; error: string } => {
      const s = state;
      if (!s.cart.length) return { ok: false, error: 'Tu rutina está vacía.' };
      for (const item of s.cart) {
        const p = s.products.find((x) => x.id === item.productId);
        if (!p || p.stock < item.qty) return { ok: false, error: `Stock insuficiente de ${p?.name ?? 'producto'}.` };
      }
      const items = s.cart.map((c) => {
        const p = s.products.find((x) => x.id === c.productId)!;
        return { productId: p.id, name: p.shortName, qty: c.qty, price: p.price };
      });
      const amount = items.reduce((t, i) => t + i.qty * i.price, 0);
      const products = s.products.map((p) => {
        const it = items.find((i) => i.productId === p.id);
        return it ? { ...p, stock: p.stock - it.qty } : p;
      });
      // El badge de la fila refleja el producto con menos stock restante.
      const stockProductId = [...items].sort(
        (a, b) => (products.find((p) => p.id === a.productId)!.stock) - (products.find((p) => p.id === b.productId)!.stock),
      )[0].productId;
      const label = items.length === 1 ? items[0].name : `${items[0].name} + ${items.length - 1} más`;
      const sale: Sale = {
        id: uid(),
        date: new Date().toISOString(),
        customer: customer.trim() || 'Sofía Mendoza',
        product: label,
        amount,
        items,
        stockProductId,
        demo: true,
      };
      const unitsSold = { ...s.kpis.unitsSold };
      items.forEach((i) => (unitsSold[i.productId] = (unitsSold[i.productId] ?? 0) + i.qty));
      const dayIdx = (new Date().getDay() + 6) % 7; // Lun = 0
      const current = s.weekly.current.map((v, i) => (i === dayIdx ? v + amount : v));
      setState({
        ...s,
        products,
        cart: [],
        sales: [sale, ...s.sales],
        kpis: { ...s.kpis, revenue: s.kpis.revenue + amount, routinesSold: s.kpis.routinesSold + 1, unitsSold },
        weekly: { ...s.weekly, current },
      });
      return { ok: true, sale };
    },
    [state],
  );

  const updateNotes = useCallback((notes: Pick<MedicalNotes, 'diagnosis' | 'treatment'>) => {
    setState((s) => ({ ...s, notes: { ...s.notes, ...notes, updatedAt: new Date().toISOString() } }));
  }, []);

  const setStock = useCallback((productId: string, stock: number) => {
    setState((s) => {
      const value = Math.max(0, Math.min(999, Math.round(stock)));
      const products = s.products.map((p) => (p.id === productId ? { ...p, stock: value } : p));
      const cart = s.cart
        .map((c) => (c.productId === productId ? { ...c, qty: Math.min(c.qty, value) } : c))
        .filter((c) => c.qty > 0);
      return { ...s, products, cart };
    });
  }, []);

  const reset = useCallback(() => setState(resetState()), []);

  const value = useMemo(
    () => ({ state, saveScan, addToCart, setQty, removeFromCart, confirmOrder, updateNotes, setStock, reset }),
    [state, saveScan, addToCart, setQty, removeFromCart, confirmOrder, updateNotes, setStock, reset],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore debe usarse dentro de AppStoreProvider');
  return ctx;
}
