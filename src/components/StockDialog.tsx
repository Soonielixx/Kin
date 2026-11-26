import { useEffect, useState } from 'react';
import { Minus, Plus, X, PackageCheck, PackageX, Save } from 'lucide-react';
import { ProductArt } from './ProductArt';
import { Badge, Button } from './ui';
import { useStore } from '../store/AppStore';
import { useToast } from './Toast';
import { stockStatus } from '../lib/utils';

export const RESTOCK_UNITS = 25;

/**
 * Editor de inventario (sólo Admin): alterna Óptimo ⇄ Agotado o ajusta unidades con − / +.
 * Los cambios rápidos (alternar) se aplican al instante; el ajuste manual se confirma con "Guardar".
 */
export function StockDialog({ productId, onClose }: { productId: string; onClose: () => void }) {
  const { state, setStock } = useStore();
  const toast = useToast();
  const product = state.products.find((p) => p.id === productId);
  const [qty, setQty] = useState(product?.stock ?? 0);

  // Si otra pestaña/compra cambia el stock mientras el diálogo está abierto, se refleja.
  useEffect(() => {
    if (product) setQty(product.stock);
  }, [product?.stock]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!product) return null;
  const current = stockStatus(product.stock);
  const draft = stockStatus(qty);
  const dirty = qty !== product.stock;

  const apply = (value: number, msg?: string) => {
    setStock(product.id, value);
    toast('success', msg ?? 'Inventario actualizado', `${product.shortName}: ${value} unidades · ${stockStatus(value)}`);
  };

  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center bg-jade/35 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-title"
    >
      <div className="w-full max-w-md animate-fadeUp overflow-hidden rounded-2xl border border-arena bg-white shadow-2xl">
        <div className="flex items-center gap-4 border-b border-arena p-5">
          <ProductArt kind={product.art} alt={product.name} className="h-16 w-16 shrink-0 overflow-hidden rounded-xl" />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-oro">Gestión de inventario</p>
            <h2 id="stock-title" className="truncate font-serif text-xl font-semibold text-jade">{product.name}</h2>
            <div className="mt-1 flex items-center gap-2 text-xs text-tinta/55">
              Actual: <b className="text-jade">{product.stock} u.</b> <Badge status={current} />
            </div>
          </div>
          <button onClick={onClose} className="self-start rounded-full p-1 text-tinta/40 hover:bg-crema hover:text-tinta" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div>
            <p className="mb-2 text-xs font-semibold text-tinta/60">Cambiar estado</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => { setQty(RESTOCK_UNITS); apply(RESTOCK_UNITS, 'Producto reabastecido'); }}
                className={`flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-3 text-sm font-semibold transition ${
                  current === 'Óptimo' ? 'border-jade-medio bg-jade-medio text-white' : 'border-jade-medio/30 text-jade-medio hover:bg-jade-claro'
                }`}
              >
                <PackageCheck className="h-4 w-4" /> Óptimo <span className="text-[11px] font-normal opacity-80">({RESTOCK_UNITS} u.)</span>
              </button>
              <button
                onClick={() => { setQty(0); apply(0, 'Producto marcado como agotado'); }}
                className={`flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-3 text-sm font-semibold transition ${
                  current === 'Agotado' ? 'border-terracota bg-terracota text-white' : 'border-terracota/30 text-terracota hover:bg-terracota/5'
                }`}
              >
                <PackageX className="h-4 w-4" /> Agotado <span className="text-[11px] font-normal opacity-80">(0 u.)</span>
              </button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-tinta/60">Ajuste manual de unidades</p>
            <div className="flex items-center gap-3">
              <div className="flex items-center overflow-hidden rounded-xl border border-arena">
                <button onClick={() => setQty((q) => Math.max(0, q - 1))} disabled={qty <= 0} className="px-3.5 py-2.5 text-jade hover:bg-crema disabled:opacity-30" aria-label="Restar una unidad">
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number" min={0} max={999} value={qty} aria-label="Unidades"
                  onChange={(e) => setQty(Math.max(0, Math.min(999, Number(e.target.value) || 0)))}
                  className="w-16 border-x border-arena py-2.5 text-center text-base font-bold text-jade outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                />
                <button onClick={() => setQty((q) => Math.min(999, q + 1))} className="px-3.5 py-2.5 text-jade hover:bg-crema" aria-label="Sumar una unidad">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Badge status={draft} />
            </div>
            <p className="mt-2 text-[11px] text-tinta/45">Óptimo: más de 10 u. · Bajo: 1 a 10 u. · Agotado: 0 u.</p>
          </div>
        </div>

        <div className="flex gap-2 border-t border-arena bg-crema/40 p-4">
          <Button variant="ghost" onClick={onClose} className="flex-1">Cerrar</Button>
          <Button onClick={() => apply(qty)} disabled={!dirty} className="flex-[2]">
            <Save className="h-4 w-4" /> Guardar {dirty ? `(${qty} u.)` : ''}
          </Button>
        </div>
      </div>
    </div>
  );
}
