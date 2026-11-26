import { useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Activity, Images, FileSignature, Pencil, Save, X, Stethoscope, Droplets, ShieldCheck, Lock, Eye } from 'lucide-react';
import { GRID } from '../lib/charts';
import { Card, Button, RingGauge } from '../components/ui';
import { MeshOverlay } from '../components/MeshOverlay';
import { useStore } from '../store/AppStore';
import { useAuth } from '../store/AuthStore';
import { useToast } from '../components/Toast';
import { longDate, shortDate } from '../lib/utils';

const signed = (n: number) => `${n >= 0 ? '+' : ''}${n}%`;

export default function Medical() {
  const { state, updateNotes } = useStore();
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [diagnosis, setDiagnosis] = useState(state.notes.diagnosis);
  const [treatment, setTreatment] = useState(state.notes.treatment);

  const evo = state.evolution;
  const first = evo[0];
  const last = evo[evo.length - 1];
  const weekAgo = evo[Math.max(0, evo.length - 8)];

  const data = {
    labels: evo.map((p) => shortDate(p.date)),
    datasets: [
      {
        label: 'Barrera Cutánea',
        data: evo.map((p) => p.barrier),
        borderColor: '#1E463A',
        backgroundColor: 'rgba(30,70,58,.08)',
        fill: true,
        tension: 0.38,
        borderWidth: 2.5,
        pointRadius: evo.map((_, i) => (i === evo.length - 1 ? 5 : 0)),
        pointBackgroundColor: '#1E463A',
      },
      {
        label: 'Hidratación',
        data: evo.map((p) => p.hydration),
        borderColor: '#C59B27',
        backgroundColor: 'rgba(197,155,39,.08)',
        fill: true,
        tension: 0.38,
        borderWidth: 2.5,
        pointRadius: evo.map((_, i) => (i === evo.length - 1 ? 5 : 0)),
        pointBackgroundColor: '#C59B27',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: { position: 'top' as const, align: 'end' as const },
      tooltip: { callbacks: { label: (c: { dataset: { label?: string }; parsed: { y: number | null } }) => ` ${c.dataset.label}: ${c.parsed.y ?? 0}%` } },
    },
    scales: {
      x: { grid: { display: false }, ticks: { maxTicksLimit: 8, maxRotation: 0 } },
      y: { min: 50, max: 100, grid: { color: GRID }, ticks: { callback: (v: string | number) => `${v}%`, stepSize: 10 } },
    },
  };

  const startEdit = () => {
    setDiagnosis(state.notes.diagnosis);
    setTreatment(state.notes.treatment);
    setEditing(true);
  };
  const save = () => {
    if (!diagnosis.trim() || !treatment.trim()) {
      toast('error', 'Campos incompletos', 'El diagnóstico y el tratamiento no pueden quedar vacíos.');
      return;
    }
    updateNotes({ diagnosis: diagnosis.trim(), treatment: treatment.trim() });
    setEditing(false);
    toast('success', 'Receta orgánica actualizada', 'Las observaciones se guardaron en el expediente.');
  };

  return (
    <>
      <div className="mb-6">
        <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-oro">
          Portal Médico
          {isAdmin ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-oro px-2 py-0.5 text-[10px] tracking-wider text-white"><Pencil className="h-3 w-3" /> Edición habilitada</span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-jade-claro px-2 py-0.5 text-[10px] tracking-wider text-jade"><Eye className="h-3 w-3" /> Vista de solo lectura</span>
          )}
        </p>
        <h1 className="font-serif text-3xl font-semibold text-jade sm:text-4xl">
          Seguimiento Dermatológico <span className="text-tinta/40">—</span> Paciente: Sofía Mendoza
        </h1>
        <div className="mt-3 h-px w-24 bg-gradient-to-r from-oro to-transparent" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-6">
          <Card title="Evolución de Hidratación y Barrera Cutánea (30 Días)" icon={<Activity className="h-5 w-5" />} ornament={false}>
            <div className="grid gap-4 px-6 pb-6 pt-2 md:grid-cols-[1fr_auto] md:items-center">
              <div className="h-64 min-w-0">
                <Line data={data} options={options} />
              </div>
              <div className="flex flex-row items-center justify-around gap-4 border-t border-arena pt-4 md:flex-col md:border-l md:border-t-0 md:pl-6 md:pt-0">
                <RingGauge value={state.adherence} label="Constancia de Rutina" size={120} />
                <div className="space-y-2 text-xs">
                  <p className="flex items-center gap-1.5 text-tinta/70"><Droplets className="h-3.5 w-3.5 text-oro" /> Hidratación 7d: <b className="text-jade">{signed(last.hydration - weekAgo.hydration)}</b></p>
                  <p className="flex items-center gap-1.5 text-tinta/70"><ShieldCheck className="h-3.5 w-3.5 text-jade" /> Barrera 30d: <b className="text-jade">{signed(last.barrier - first.barrier)}</b></p>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Historial de Escaneos Diarios" subtitle={`${state.scans.length} registros biométricos`} icon={<Images className="h-5 w-5" />} ornament={false}>
            <div className="flex snap-x gap-4 overflow-x-auto px-6 pb-6 pt-4">
              {state.scans.map((s, i) => (
                <figure key={s.id} className="w-40 shrink-0 snap-start">
                  <div className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 ${i === 0 ? 'border-oro' : 'border-arena'}`}>
                    <img src={s.image} alt={`Escaneo del ${shortDate(s.date)}`} className="h-full w-full object-cover" loading="lazy" />
                    <div className="absolute inset-0 bg-jade/15" />
                    <MeshOverlay active={false} />
                    {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-oro px-2 py-0.5 text-[9px] font-bold text-white">Más reciente</span>}
                  </div>
                  <figcaption className="mt-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-jade">{shortDate(s.date)}</span>
                    <span className="text-tinta/55">💧{s.hydration}% · ☀{s.luminosity}%</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Card>
        </div>

        <Card title="Observaciones del Dermatólogo" subtitle={state.notes.doctor} icon={<Stethoscope className="h-5 w-5" />} variant="double" className="lg:self-start">
          <div className="space-y-5 px-6 pb-6 pt-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-oro">Diagnóstico</h3>
              {editing && isAdmin ? (
                <textarea value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} rows={5} className="mt-2 w-full resize-y rounded-xl border border-arena bg-crema/40 p-3 text-sm leading-relaxed outline-none focus:border-jade focus:ring-2 focus:ring-jade/15" />
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-tinta/85">{state.notes.diagnosis}</p>
              )}
            </div>
            <div className="h-px bg-arena" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-oro">Tratamiento sugerido</h3>
              {editing && isAdmin ? (
                <textarea value={treatment} onChange={(e) => setTreatment(e.target.value)} rows={6} className="mt-2 w-full resize-y rounded-xl border border-arena bg-crema/40 p-3 text-sm leading-relaxed outline-none focus:border-jade focus:ring-2 focus:ring-jade/15" />
              ) : (
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-tinta/85">{state.notes.treatment}</p>
              )}
            </div>
            <p className="text-[11px] text-tinta/45">Última actualización: {longDate(state.notes.updatedAt)}</p>

            {!isAdmin ? (
              <div className="flex items-start gap-3 rounded-xl border border-arena bg-crema/60 p-4 text-xs leading-relaxed text-tinta/65">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-oro" />
                Sólo tu especialista puede actualizar la receta. Si tienes dudas sobre tu tratamiento, coméntalo en tu próxima consulta.
              </div>
            ) : editing ? (
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setEditing(false)} className="flex-1"><X className="h-4 w-4" /> Cancelar</Button>
                <Button onClick={save} className="flex-[2]"><Save className="h-4 w-4" /> Guardar Receta</Button>
              </div>
            ) : (
              <Button onClick={startEdit} className="w-full py-3.5">
                <FileSignature className="h-4 w-4" /> Actualizar Receta Orgánica <Pencil className="h-3.5 w-3.5 opacity-60" />
              </Button>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
