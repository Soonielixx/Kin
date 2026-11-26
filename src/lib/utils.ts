import type { Sensitivity } from './types';

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const mxn = (n: number) =>
  `$${n.toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} MXN`;

export const isoDay = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export const shortDate = (iso: string) => {
  const d = iso.length === 10 ? new Date(`${iso}T12:00:00`) : new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

export const longDate = (iso: string) =>
  new Date(iso).toLocaleString('es-MX', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** Barrera cutánea estimada a partir de hidratación y sensibilidad. */
export const barrierFrom = (hydration: number, sensitivity: Sensitivity, jitter = 0) =>
  clamp(Math.round(hydration * 0.75 + 22 - (sensitivity === 'Media' ? 4 : 0) + ((jitter % 3) - 1)), 50, 98);

export const hydrationLabel = (h: number) => (h >= 72 ? 'Óptima' : h >= 68 ? 'Adecuada' : 'Mejorable');
export const luminosityLabel = (l: number) => (l >= 80 ? 'Radiante' : l >= 75 ? 'Luminosa' : 'Apagada');

export type StockStatus = 'Óptimo' | 'Bajo' | 'Agotado';
export const stockStatus = (stock: number): StockStatus => (stock <= 0 ? 'Agotado' : stock <= 10 ? 'Bajo' : 'Óptimo');

export function dailyAdvice(h: number, l: number, s: Sensitivity): string {
  if (s === 'Media' && h < 72)
    return "Tu barrera está algo reactiva. Limpia con el Jabón Líquido Cuidado Suave K'IN y evita exfoliantes durante 48 h.";
  if (s === 'Media')
    return "Sensibilidad moderada detectada: usa agua tibia, seca sin frotar y sella con la Crema Facial Hidratante K'IN.";
  if (h < 70)
    return "Hidratación por debajo de tu media. Aplica la Crema Facial Hidratante K'IN sobre la piel aún húmeda y bebe 2 L de agua hoy.";
  if (l < 78)
    return "Tu luminosidad puede mejorar: esta noche retira impurezas con el Desmaquillante Bifásico K'IN antes de hidratar.";
  return "Aplica la Crema Facial Hidratante K'IN después del escaneo para sellar la humedad natural.";
}
