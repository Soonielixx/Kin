import { useMemo, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Download, Search, TrendingUp, ClipboardList, Star, Wallet, Package, Pencil, Boxes } from 'lucide-react';
import { GRID } from '../lib/charts';
import { Card, Button, Badge } from '../components/ui';
import { useStore } from '../store/AppStore';
import { useAuth } from '../store/AuthStore';
import { StockDialog } from '../components/StockDialog';
import { useToast } from '../components/Toast';
import { mxn, shortDate, stockStatus } from '../lib/utils';

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export default function Admin() {
  const { state } = useStore();
  const { isAdmin } = useAuth();
  const [editing, setEditing] = useState<string | null>(null);
  const toast = useToast();
  const [q, setQ] = useState('');

  const star = useMemo(() => {
    const [id, units] = Object.entries(state.kpis.unitsSold).sort((a, b) => b[1] - a[1])[0] ?? ['crema-facial', 0];
    return { product: state.products.find((p) => p.id === id), units };
  }, [state.kpis.unitsSold, state.products]);

  const demoSales = state.sales.filter((s) => s.demo);
  const demoRevenue = demoSales.reduce((t, s) => t + s.amount, 0);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return state.sales
      .map((s) => ({ ...s, status: stockStatus(state.products.find((p) => p.id === s.stockProductId)?.stock ?? 0) }))
      .filter((s) => !term || s.customer.toLowerCase().includes(term) || s.product.toLowerCase().includes(term) || s.items.some((i) => i.name.toLowerCase().includes(term)));
  }, [state.sales, state.products, q]);

  const todayIdx = (new Date().getDay() + 6) % 7;

  const chartData = {
    labels: DAYS,
    datasets: [
      { label: 'Semana actual', data: state.weekly.current, backgroundColor: '#2E6F5E', borderRadius: 6, maxBarThickness: 22 },
      { label: 'Semana anterior', data: state.weekly.previous, backgroundColor: '#C59B27', borderRadius: 6, maxBarThickness: 22 },
    ],
  };
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const, align: 'end' as const },
      tooltip: { callbacks: { label: (c: { dataset: { label?: string }; parsed: { y: number | null } }) => ` ${c.dataset.label}: ${mxn(c.parsed.y ?? 0)}` } },
    },
    scales: {
      x: { grid: { display: false }, ticks: { callback: (_v: string | number, i: number) => DAYS[i].slice(0, 3) } },
      y: {
        min: 0,
        suggestedMax: 15000,
        grid: { color: GRID },
        ticks: { stepSize: 3000, callback: (v: string | number) => (Number(v) === 0 ? '0' : `${Number(v) / 1000}k`) },
      },
    },
  };

  const downloadCsv = () => {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      ['Fecha', 'Cliente', 'Producto', 'Monto (MXN)', 'Estado de Stock'].map(esc).join(','),
      ...rows.map((r) => [shortDate(r.date), r.customer, r.product, r.amount, r.status].map(esc).join(',')),
    ];
    const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kin-ventas-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('success', 'CSV generado', `${rows.length} registros exportados.`);
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-semibold text-jade sm:text-4xl">Panel de Control de Ventas &amp; Administración</h1>
        <p className="mt-1 text-sm text-tinta/60">Administración General y Control de Ventas de K'IN</p>
        <div className="mt-3 h-px w-24 bg-gradient-to-r from-oro to-transparent" />
      </div>

      {/* KPIs */}
      <div className="grid gap-5 sm:grid-cols-3">
        <Kpi icon={<Wallet className="h-5 w-5" />} label="Ingresos del Mes" value={mxn(state.kpis.revenue)}
          foot={<span className="inline-flex items-center gap-1 font-semibold text-jade-medio"><TrendingUp className="h-3.5 w-3.5" /> +{state.kpis.revenueGrowth}%{demoRevenue > 0 && <span className="font-normal text-tinta/50"> · {mxn(demoRevenue)} en esta sesión</span>}</span>} />
        <Kpi icon={<ClipboardList className="h-5 w-5" />} label="Rutinas Vendidas" value={state.kpis.routinesSold.toLocaleString('es-MX')}
          foot={<span className="text-tinta/60">Planes de cuidado diario{demoSales.length > 0 && <b className="text-jade-medio"> · +{demoSales.length} hoy</b>}</span>} />
        <Kpi icon={<Star className="h-5 w-5" />} label="Producto Estrella" value={star.product?.shortName ?? '—'} serif
          foot={<span className="text-tinta/60">{star.units} unidades vendidas</span>} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.35fr]">
        <Card title="Ventas Semanales (MXN)" subtitle="Comparativo semana actual vs. anterior" icon={<TrendingUp className="h-5 w-5" />} ornament={false} className="lg:self-start">
          <div className="h-80 px-4 pb-5 pt-3">
            <Bar data={chartData} options={chartOptions} />
          </div>
          <p className="px-6 pb-5 text-[11px] text-tinta/50">Los pedidos confirmados en la demo se suman al día de hoy ({DAYS[todayIdx]}).</p>
        </Card>

        <Card title="Registro de Ventas e Inventario" icon={<Package className="h-5 w-5" />} ornament={false}>
          <div className="flex flex-col gap-3 px-6 pt-4 sm:flex-row">
            <label className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta/40" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar por cliente o producto…"
                className="w-full rounded-xl border border-arena bg-crema/50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-jade focus:bg-white focus:ring-2 focus:ring-jade/15"
              />
            </label>
            <Button variant="ghost" onClick={downloadCsv}><Download className="h-4 w-4" /> Descargar CSV</Button>
          </div>
          <div className="mt-4 max-h-[420px] overflow-auto px-2 pb-4">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-arena text-[11px] uppercase tracking-wider text-tinta/50">
                  <th className="px-4 py-2.5 font-semibold">Cliente</th>
                  <th className="px-4 py-2.5 font-semibold">Producto</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Monto</th>
                  <th className="px-4 py-2.5 font-semibold">Estado de Stock</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className={`border-b border-arena/60 last:border-0 ${r.demo ? 'animate-fadeUp bg-oro-claro/30' : ''}`}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-jade">{r.customer}</p>
                      <p className="text-[11px] text-tinta/45">{shortDate(r.date)}{r.demo && ' · Nuevo'}</p>
                    </td>
                    <td className="px-4 py-3 text-tinta/80" title={r.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}>{r.product}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-tinta">{mxn(r.amount)}</td>
                    <td className="px-4 py-3">
                      {isAdmin ? (
                        <button
                          onClick={() => setEditing(r.stockProductId)}
                          className="group/badge inline-flex items-center gap-1 rounded-full outline-none ring-oro/50 transition hover:ring-2 focus-visible:ring-2"
                          title="Editar inventario de este producto"
                        >
                          <Badge status={r.status} />
                          <Pencil className="h-3 w-3 text-tinta/30 transition group-hover/badge:text-jade" />
                        </button>
                      ) : (
                        <Badge status={r.status} />
                      )}
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-tinta/50">Sin resultados para "{q}"</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="border-t border-arena px-6 py-4">
            <div className="mb-2.5 flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-tinta/45">
                <Boxes className="h-3.5 w-3.5" /> Inventario en tiempo real
              </p>
              {isAdmin && <p className="text-[11px] text-tinta/40">Clic en un producto para editar</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              {state.products.map((p) => {
                const st = stockStatus(p.stock);
                const dot = st === 'Agotado' ? 'bg-terracota' : st === 'Bajo' ? 'bg-oro' : 'bg-jade-medio';
                const body = (
                  <>
                    <span className={`h-2 w-2 rounded-full ${dot}`} />
                    {p.shortName}: <b className={st === 'Agotado' ? 'text-terracota' : 'text-jade'}>{p.stock}</b>
                    <span className="sr-only">({st})</span>
                  </>
                );
                return isAdmin ? (
                  <button
                    key={p.id}
                    onClick={() => setEditing(p.id)}
                    title={`${st} · clic para editar`}
                    className="group/pill inline-flex items-center gap-1.5 rounded-full border border-arena bg-white px-3 py-1.5 text-xs text-tinta/75 transition hover:-translate-y-px hover:border-oro hover:shadow-sm active:translate-y-0"
                  >
                    {body}
                    <Pencil className="h-3 w-3 text-tinta/25 transition group-hover/pill:text-oro" />
                  </button>
                ) : (
                  <span key={p.id} className="inline-flex items-center gap-1.5 rounded-full border border-arena px-3 py-1.5 text-xs text-tinta/75">{body}</span>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
      {editing && isAdmin && <StockDialog productId={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function Kpi({ icon, label, value, foot, serif }: { icon: React.ReactNode; label: string; value: string; foot: React.ReactNode; serif?: boolean }) {
  return (
    <Card variant="double" className="p-0">
      <div className="px-6 py-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-tinta/60">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-jade-claro text-jade">{icon}</span>
          {label}
        </div>
        <p className={`mt-3 text-jade ${serif ? 'font-serif text-[28px] font-semibold leading-tight' : 'text-3xl font-bold'}`}>{value}</p>
        <p className="mt-1.5 text-xs">{foot}</p>
      </div>
    </Card>
  );
}
