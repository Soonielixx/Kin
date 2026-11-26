import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, CameraOff, Lightbulb, ScanFace, Save, Sparkles, Loader2 } from 'lucide-react';
import { Card, Button, RingGauge, SemiGauge, PageTitle } from '../components/ui';
import { MeshOverlay, ViewfinderCorners } from '../components/MeshOverlay';
import { useStore, type NewScan } from '../store/AppStore';
import { useToast } from '../components/Toast';
import { faceSvg } from '../lib/faceArt';
import { barrierFrom, dailyAdvice, hydrationLabel, luminosityLabel, longDate, randInt } from '../lib/utils';
import type { Sensitivity } from '../lib/types';

type CamMode = 'requesting' | 'live' | 'simulated';

const SCAN_MS = 3000;
const SIM_IMAGE = faceSvg(0);

function scanMessage(p: number): string {
  if (p < 18) return 'Calibrando luz...';
  if (p < 40) return 'Detectando puntos faciales...';
  if (p < 65) return 'Mapeando textura y poros...';
  return `Analizando hidratación y barrera cutánea... ${Math.round(p)}%`;
}

export default function Scanner() {
  const { state, saveScan } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  const [mode, setMode] = useState<CamMode>('requesting');
  const [camNote, setCamNote] = useState('');
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pending, setPending] = useState<NewScan | null>(null);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const startCamera = useCallback(async () => {
    setMode('requesting');
    if (!navigator.mediaDevices?.getUserMedia) {
      setMode('simulated');
      setCamNote('Tu navegador no permite acceso a la cámara (se requiere HTTPS). Modo simulación activo.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      setMode('live');
      setCamNote('');
    } catch (err) {
      const name = (err as DOMException)?.name;
      setMode('simulated');
      setCamNote(
        name === 'NotAllowedError'
          ? 'Permiso de cámara denegado. Modo simulación activo.'
          : name === 'NotFoundError'
            ? 'No se detectó cámara en este equipo. Modo simulación activo.'
            : 'No fue posible iniciar la cámara. Modo simulación activo.',
      );
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stopStream();
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [startCamera]);

  // Conecta el stream al <video> cuando éste se monta.
  useEffect(() => {
    if (mode === 'live' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [mode]);

  const switchToSimulation = () => {
    stopStream();
    setMode('simulated');
    setCamNote('Modo simulación activado manualmente.');
  };

  const capture = (): string => {
    const v = videoRef.current;
    if (mode === 'live' && v && v.videoWidth) {
      const w = 320;
      const h = Math.round((v.videoHeight / v.videoWidth) * w);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1); // espejo, igual que la vista previa
        ctx.drawImage(v, 0, 0, w, h);
        return canvas.toDataURL('image/jpeg', 0.72);
      }
    }
    return faceSvg(randInt(0, 3));
  };

  const generateMetrics = (image: string): NewScan => {
    // Promedio de dos tiradas: sigue en 65–88 % pero con resultados más realistas.
    const hydration = Math.round((randInt(65, 88) + randInt(65, 88)) / 2);
    const luminosity = Math.min(92, Math.max(70, hydration + randInt(-4, 10)));
    const sensitivity: Sensitivity = Math.random() < (hydration < 72 ? 0.6 : 0.2) ? 'Media' : 'Baja';
    return { hydration, luminosity, sensitivity, barrier: barrierFrom(hydration, sensitivity, randInt(0, 2)), image, simulated: mode !== 'live' };
  };

  const startScan = () => {
    if (scanning || mode === 'requesting') return;
    setScanning(true);
    setProgress(0);
    const t0 = performance.now();
    timerRef.current = window.setInterval(() => {
      const p = Math.min(100, ((performance.now() - t0) / SCAN_MS) * 100);
      setProgress(p);
      if (p >= 100) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        const result = generateMetrics(capture());
        setPending(result);
        setScanning(false);
        toast('success', 'Escaneo completado', `Hidratación ${result.hydration}% · Luminosidad ${result.luminosity}%`);
      }
    }, 50);
  };

  const latest = state.scans[0];
  const shown = pending ?? latest;
  const h = shown?.hydration ?? 74;
  const l = shown?.luminosity ?? 82;
  const s = shown?.sensitivity ?? 'Baja';

  const handleSave = () => {
    if (!pending) return;
    saveScan(pending);
    toast('success', 'Escaneo guardado', 'Añadido a tu historial médico. Esta es tu rutina recomendada.');
    navigate('/rutina');
  };

  return (
    <>
      <PageTitle title="Escáner Diario" subtitle="Análisis biométrico de tu piel en 3 segundos, cada mañana." />
      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        {/* --- Columna izquierda: escáner --- */}
        <section className="overflow-hidden rounded-2xl border-[3px] border-jade bg-jade shadow-sm">
          <div className="flex items-center justify-between px-5 py-3">
            <span className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-oro-claro">
              <span className={`h-2.5 w-2.5 rounded-full ${mode === 'live' ? 'animate-pulseDot bg-emerald-400' : 'bg-oro'}`} />
              Escáner Facial Activo
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white/80">
              {mode === 'live' ? 'Cámara en vivo' : mode === 'simulated' ? 'Modo simulación' : 'Solicitando cámara…'}
            </span>
          </div>

          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0f2a22]">
            {mode === 'live' && <video ref={videoRef} playsInline muted className="h-full w-full -scale-x-100 object-cover" />}
            {mode === 'simulated' && <img src={SIM_IMAGE} alt="Silueta facial de simulación" className="h-full w-full object-cover" />}
            {mode === 'requesting' && (
              <div className="grid h-full place-items-center text-white/70">
                <div className="flex flex-col items-center gap-2 text-sm">
                  <Loader2 className="h-6 w-6 animate-spin text-oro" />
                  Esperando permiso de cámara…
                </div>
              </div>
            )}

            {mode !== 'requesting' && (
              <>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-jade/10 via-transparent to-jade/40" />
                <MeshOverlay active={scanning} className={scanning ? 'opacity-100' : 'opacity-70'} />
                <ViewfinderCorners />
                {scanning && (
                  <div className="pointer-events-none absolute inset-x-6 h-[2px] animate-laser bg-oro shadow-[0_0_18px_4px_rgba(197,155,39,.65)]" />
                )}
              </>
            )}

            {/* Barra de progreso inferior */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-5 pb-4 pt-10">
              <p className="mb-2 text-xs font-medium text-white/90">
                {scanning ? scanMessage(progress) : pending ? 'Análisis completado ✓' : 'Centra tu rostro dentro del marco dorado'}
              </p>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/20">
                <div className="h-full rounded-full bg-gradient-to-r from-oro to-[#E8C665] transition-[width] duration-75" style={{ width: `${scanning ? progress : pending ? 100 : 0}%` }} />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 px-5 py-4">
            <Button variant="gold" onClick={startScan} disabled={scanning || mode === 'requesting'} className="flex-1 sm:flex-none">
              {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanFace className="h-4 w-4" />}
              {scanning ? `Escaneando… ${Math.ceil((SCAN_MS * (1 - progress / 100)) / 1000)}s` : pending ? 'Repetir Escaneo (3s)' : 'Iniciar Escaneo (3s)'}
            </Button>
            {mode === 'live' ? (
              <button onClick={switchToSimulation} disabled={scanning} className="inline-flex items-center gap-1.5 text-xs text-white/70 hover:text-white">
                <CameraOff className="h-3.5 w-3.5" /> Usar modo simulación
              </button>
            ) : mode === 'simulated' ? (
              <button onClick={startCamera} disabled={scanning} className="inline-flex items-center gap-1.5 text-xs text-white/70 hover:text-white">
                <Camera className="h-3.5 w-3.5" /> Reintentar cámara
              </button>
            ) : null}
            {camNote && <p className="w-full text-[11px] text-oro-claro/80">{camNote}</p>}
          </div>
        </section>

        {/* --- Columna derecha: diagnóstico --- */}
        <Card title="Diagnóstico Cutáneo Diario" subtitle={pending ? 'Resultados en tiempo real' : latest ? `Último escaneo · ${longDate(latest.date)}` : 'Resultados en tiempo real'} icon={<Sparkles className="h-5 w-5" />}>
          <div className="px-6 pb-6">
            {pending && (
              <span className="mt-3 inline-flex rounded-full bg-oro-claro px-3 py-1 text-[11px] font-semibold text-[#8a6a12]">Nuevo · sin guardar</span>
            )}
            <div key={shown?.hydration ?? 0} className="mt-5 grid animate-fadeUp grid-cols-3 items-end gap-2">
              <RingGauge value={h} label="Hidratación" caption={hydrationLabel(h)} size={112} />
              <RingGauge value={l} label="Luminosidad" caption={luminosityLabel(l)} color="#2E6F5E" track="#E4EEEA" size={112} />
              <SemiGauge level={s} />
            </div>

            <div className="mt-6 rounded-2xl border border-oro/40 bg-oro-claro/50 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-jade">
                <Lightbulb className="h-4 w-4 text-oro" /> Consejo del Día
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-tinta/80">{dailyAdvice(h, l, s)}</p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-crema p-3">
                <p className="text-tinta/50">Barrera cutánea</p>
                <p className="text-lg font-bold text-jade">{shown?.barrier ?? 78}%</p>
              </div>
              <div className="rounded-xl bg-crema p-3">
                <p className="text-tinta/50">Escaneos registrados</p>
                <p className="text-lg font-bold text-jade">{state.scans.length}</p>
              </div>
            </div>

            <p className="mt-6 text-center font-serif text-lg italic text-jade/80">"Tu piel es el reflejo del sol que llevas dentro."</p>
            <Button onClick={handleSave} disabled={!pending} className="mt-3 w-full py-3.5">
              <Save className="h-4 w-4" /> Guardar y Ver Rutina Recomendada
            </Button>
            {!pending && <p className="mt-2 text-center text-[11px] text-tinta/45">Realiza un escaneo para guardar un nuevo registro.</p>}
          </div>
        </Card>
      </div>
    </>
  );
}
