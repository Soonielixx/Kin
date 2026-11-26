import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, PackageCheck, PackageX, ScanFace, Leaf, Sun, Moon } from 'lucide-react';
import { Card, Button, PageTitle, Badge } from '../components/ui';
import { ProductArt } from '../components/ProductArt';
import { useStore } from '../store/AppStore';
import { useToast } from '../components/Toast';
import { recommendRoutine } from '../lib/recommender';
import { hydrationLabel, luminosityLabel, mxn, shortDate, stockStatus } from '../lib/utils';

export default function Routine() {
  const { state, addToCart, setQty, removeFromCart, confirmOrder } = useStore();
  const toast = useToast();
  const [customer, setCustomer] = useState('Sofía Mendoza');
  const latest = state.scans[0];
  const recs = useMemo(() => recommendRoutine(state.products, latest), [state.products, latest]);

  const cartLines = state.cart
    .map((c) => ({ ...c, product: state.products.find((p) => p.id === c.productId)! }))
    .filter((c) => c.product);
  const subtotal = cartLines.reduce((t, c) => t + c.qty * c.product.price, 0);
  const others = state.products.filter((p) => !recs.some((r) => r.product.id === p.id));

  const add = (id: string) => {
    const p = state.products.find((x) => x.id === id);
    if (addToCart(id)) toast('success', 'Agregado a tu rutina', p?.name);
    else toast('error', 'Sin stock disponible', `No hay más unidades de ${p?.name ?? 'este producto'}.`);
  };

  const available = recs.filter((r) => r.product.stock > 0);
  const addAll = () => {
    let added = 0;
    available.forEach((r) => addToCart(r.product.id) && added++);
    const skipped = recs.length - available.length;
    if (added)
      toast('success', 'Rutina agregada', `${added} producto${added > 1 ? 's' : ''} añadido${added > 1 ? 's' : ''}${skipped ? ` · ${skipped} agotado${skipped > 1 ? 's' : ''} omitido${skipped > 1 ? 's' : ''}` : ''}.`);
    else toast('error', 'No se pudo agregar', 'Los productos recomendados están agotados.');
  };

  const confirm = () => {
    const res = confirmOrder(customer);
    if (res.ok) toast('success', '¡Pedido confirmado!', `${res.sale.customer} · ${mxn(res.sale.amount)}. Registrado en Ventas & Admin.`);
    else toast('error', 'No se pudo confirmar', res.error);
  };

  const stepIcon = [Sun, Leaf, Moon];

  return (
    <>
      <PageTitle title="Mi Rutina" subtitle="Recomendaciones inteligentes basadas en tu último diagnóstico cutáneo." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card
            title="Tu Rutina de 3 Pasos K'IN"
            subtitle="Productos recomendados para tu piel"
            action={
              <Button onClick={addAll} className="hidden shrink-0 sm:inline-flex" disabled={!available.length}>
                <ShoppingBag className="h-4 w-4" /> Agregar los 3
              </Button>
            }
            ornament={false}
          >
            <div className="px-6 pb-6">
              {latest ? (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-crema px-3 py-1 text-tinta/70">Diagnóstico del {shortDate(latest.date)}</span>
                  <span className="rounded-full bg-oro-claro px-3 py-1 font-semibold text-[#8a6a12]">Hidratación {latest.hydration}% · {hydrationLabel(latest.hydration)}</span>
                  <span className="rounded-full bg-jade-claro px-3 py-1 font-semibold text-jade">Luminosidad {latest.luminosity}% · {luminosityLabel(latest.luminosity)}</span>
                  <span className="rounded-full bg-arena/60 px-3 py-1 font-semibold text-jade">Sensibilidad {latest.sensitivity}</span>
                </div>
              ) : (
                <Link to="/escaner" className="mt-3 inline-flex items-center gap-2 text-sm text-jade underline">
                  <ScanFace className="h-4 w-4" /> Realiza tu primer escaneo
                </Link>
              )}

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {recs.map((r, i) => {
                  const Icon = stepIcon[i] ?? Leaf;
                  const inCart = state.cart.find((c) => c.productId === r.product.id)?.qty ?? 0;
                  const soldOut = r.product.stock <= 0;
                  const low = !soldOut && r.product.stock <= 10;
                  const maxed = !soldOut && inCart >= r.product.stock;
                  return (
                    <article
                      key={r.product.id}
                      className={`group flex animate-fadeUp flex-col overflow-hidden rounded-2xl border bg-white transition ${soldOut ? 'border-terracota/40' : 'border-arena hover:-translate-y-0.5 hover:shadow-md'}`}
                      style={{ animationDelay: `${i * 80}ms` }}
                    >
                      <div className="relative">
                        <ProductArt kind={r.product.art} alt={r.product.name} className={`h-48 w-full overflow-hidden transition ${soldOut ? 'opacity-55 grayscale-[70%]' : ''}`} />
                        {soldOut && (
                          <span className="absolute right-3 top-3 rounded-full bg-terracota px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm">Agotado</span>
                        )}
                        {low && (
                          <span className="absolute right-3 top-3 rounded-full bg-oro px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">¡Últimas {r.product.stock}!</span>
                        )}
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-jade px-2.5 py-1 text-[11px] font-semibold text-oro-claro">
                          <Icon className="h-3 w-3" /> Paso {i + 1}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-widest text-oro">{r.product.step}</p>
                        <h3 className="mt-1 font-serif text-xl font-semibold leading-tight text-jade">{r.product.name}</h3>
                        <p className="text-[11px] text-tinta/45">{r.product.size}</p>
                        <p className="mt-1.5 flex-1 text-xs leading-relaxed text-tinta/60">{r.reason}</p>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-lg font-bold text-jade">{mxn(r.product.price)}</span>
                          {inCart > 0 && <span className="text-[11px] text-jade-medio">×{inCart} en carrito</span>}
                        </div>
                        {soldOut ? (
                          <Button disabled className="mt-3 w-full !bg-terracota/15 !text-terracota" aria-label={`${r.product.name} agotado`}>
                            <PackageX className="h-4 w-4" /> Agotado
                          </Button>
                        ) : (
                          <Button onClick={() => add(r.product.id)} disabled={maxed} className="mt-3 w-full">
                            <Plus className="h-4 w-4" /> {maxed ? 'Sin más unidades' : 'Agregar al carrito'}
                          </Button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
              <Button onClick={addAll} className="mt-4 w-full sm:hidden" disabled={!available.length}>
                <ShoppingBag className="h-4 w-4" /> Agregar los 3 juntos
              </Button>
            </div>
          </Card>

          <Card title="Complementa tu ritual" subtitle="Resto del catálogo K'IN" ornament={false}>
            <div className="grid gap-3 px-6 pb-6 pt-4 sm:grid-cols-2">
              {others.map((p) => {
                const st = stockStatus(p.stock);
                return (
                  <div key={p.id} className="flex items-center gap-3 rounded-xl border border-arena p-3">
                    <ProductArt kind={p.art} alt={p.name} className="h-20 w-20 shrink-0 overflow-hidden rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-jade">{p.name}</p>
                      <p className="text-xs text-tinta/60">{mxn(p.price)} · {p.size}</p>
                      <div className="mt-1"><Badge status={st} /></div>
                    </div>
                    <Button variant="ghost" onClick={() => add(p.id)} disabled={p.stock <= 0} className="px-3" aria-label={`Agregar ${p.name}`}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* --- Checkout --- */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Card title="Tu Rutina Personalizada" subtitle="Resumen de pedido" icon={<ShoppingBag className="h-5 w-5" />} variant="double">
            <div className="px-6 pb-6 pt-4">
              {cartLines.length === 0 ? (
                <div className="rounded-xl border border-dashed border-arena bg-crema/60 p-6 text-center text-sm text-tinta/55">
                  Tu carrito está vacío.<br />Agrega los productos de tu rutina.
                </div>
              ) : (
                <ul className="divide-y divide-arena">
                  {cartLines.map((c) => (
                    <li key={c.productId} className="flex items-center gap-3 py-3">
                      <ProductArt kind={c.product.art} alt={c.product.name} className="h-14 w-14 shrink-0 overflow-hidden rounded-lg" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-jade">{c.product.shortName}</p>
                        <p className="text-xs text-tinta/55">{mxn(c.product.price)} c/u</p>
                        <div className="mt-1 inline-flex items-center rounded-lg border border-arena">
                          <button className="px-2 py-0.5 text-jade hover:bg-crema" onClick={() => setQty(c.productId, c.qty - 1)} aria-label="Restar"><Minus className="h-3 w-3" /></button>
                          <span className="w-6 text-center text-xs font-semibold">{c.qty}</span>
                          <button className="px-2 py-0.5 text-jade hover:bg-crema disabled:opacity-30" disabled={c.qty >= c.product.stock} onClick={() => setQty(c.productId, c.qty + 1)} aria-label="Sumar"><Plus className="h-3 w-3" /></button>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-jade">{mxn(c.qty * c.product.price)}</p>
                        <button onClick={() => removeFromCart(c.productId)} className="mt-1 text-tinta/40 hover:text-terracota" aria-label="Quitar"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-4 flex items-baseline justify-between border-t border-arena pt-4">
                <span className="text-sm font-semibold text-tinta/70">Subtotal:</span>
                <span className="text-2xl font-bold text-jade">{mxn(subtotal)}</span>
              </div>
              <p className="text-right text-[11px] text-tinta/45">Envío gratis en pedidos de rutina completa</p>

              <label className="mt-5 block text-xs font-semibold text-tinta/70" htmlFor="customer">Nombre del cliente (opcional)</label>
              <input
                id="customer"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                placeholder="Sofía Mendoza"
                className="mt-1.5 w-full rounded-xl border border-arena bg-crema/50 px-3 py-2.5 text-sm outline-none transition focus:border-jade focus:bg-white focus:ring-2 focus:ring-jade/15"
              />
              <Button onClick={confirm} disabled={!cartLines.length} className="mt-4 w-full py-3.5">
                <PackageCheck className="h-4 w-4" /> Confirmar Pedido
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
