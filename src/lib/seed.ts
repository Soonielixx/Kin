import type { AppState, EvolutionPoint, Product, Sale, Scan } from './types';
import { faceSvg } from './faceArt';
import { barrierFrom, isoDay, uid } from './utils';

export const STATE_VERSION = 2; // v2: catálogo con fotografías oficiales

// Catálogo oficial K'IN (precios de referencia para la demo: editables aquí).
export const SEED_PRODUCTS: Product[] = [
  {
    id: 'crema-facial',
    name: "Crema Facial Hidratante K'IN",
    shortName: "Crema Facial K'IN",
    price: 420,
    stock: 42,
    size: '50 ml',
    description: 'Aloe, ácido hialurónico vegetal y miel melipona. Hidratación profunda de 24 h.',
    art: 'crema-facial',
    routineOrder: 3,
    step: 'Hidratar',
  },
  {
    id: 'desmaquillante',
    name: "Desmaquillante Bifásico K'IN",
    shortName: 'Desmaquillante Bifásico',
    price: 290,
    stock: 35,
    size: '120 ml',
    description: 'Fase oleosa de jojoba y fase acuosa de caléndula. Retira maquillaje sin resecar.',
    art: 'desmaquillante',
    routineOrder: 1,
    step: 'Desmaquillar',
  },
  {
    id: 'jabon-liquido',
    name: "Jabón Líquido Cuidado Suave K'IN",
    shortName: 'Jabón Líquido Suave',
    price: 260,
    stock: 24,
    size: '250 ml',
    description: 'Limpieza suave con base de coco y manzanilla. Respeta el pH y la barrera cutánea.',
    art: 'jabon-liquido',
    routineOrder: 2,
    step: 'Limpiar',
  },
  {
    id: 'jabon-barra',
    name: "Jabón en Barra Artesanal K'IN",
    shortName: 'Jabón en Barra',
    price: 180,
    stock: 7,
    size: '120 g',
    description: 'Elaborado en frío con avena, miel y aceite de oliva. Limpieza nutritiva diaria.',
    art: 'jabon-barra',
    routineOrder: 2,
    step: 'Limpiar',
  },
  {
    id: 'crema-corporal',
    name: "Crema Corporal Hidratante K'IN",
    shortName: 'Crema Corporal',
    price: 480,
    stock: 0,
    size: '200 ml',
    description: 'Manteca de cacao, karité y chía. Nutre y sella la hidratación de todo el cuerpo.',
    art: 'crema-corporal',
    routineOrder: 4,
    step: 'Nutrir',
  },
];

function daysAgo(n: number, hour = 9): Date {
  const d = new Date();
  d.setHours(hour, 15, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

function seedScans(): Scan[] {
  // 4 escaneos previos: hoy-2, -4, -6, -8 (p. ej. 24, 22, 20, 18 Nov)
  const data: [number, number, number, 'Baja' | 'Media'][] = [
    [2, 74, 82, 'Baja'],
    [4, 71, 79, 'Baja'],
    [6, 68, 76, 'Media'],
    [8, 66, 73, 'Media'],
  ];
  return data.map(([ago, h, l, s], i) => ({
    id: uid(),
    date: daysAgo(ago).toISOString(),
    hydration: h,
    luminosity: l,
    sensitivity: s,
    barrier: barrierFrom(h, s, i),
    image: faceSvg(i),
    simulated: true,
  }));
}

function seedEvolution(): EvolutionPoint[] {
  // 30 días que terminan ayer, con tendencia ascendente suave.
  const points: EvolutionPoint[] = [];
  for (let i = 30; i >= 1; i--) {
    const t = (30 - i) / 29;
    const wave = Math.sin(i * 1.3) * 2.2;
    const hydration = Math.round(60 + t * 15 + wave);
    const barrier = Math.round(62 + t * 16 + Math.cos(i * 0.9) * 1.8);
    points.push({ date: isoDay(daysAgo(i)), hydration, barrier });
  }
  return points;
}

function seedSales(): Sale[] {
  const rows: [string, string, number, string, number][] = [
    ['Alexa Yaneri Cruz', "Crema Facial K'IN", 1200, 'crema-facial', 1],
    ['Samanta Cruz', 'Desmaquillante Bifásico', 850, 'desmaquillante', 2],
    ['Daniela Perez', 'Jabón en Barra y Kit Facial', 1450, 'jabon-barra', 3],
    ['Yuliana Díaz', "Crema Facial K'IN", 1200, 'crema-facial', 4],
    ['Karina Marín', 'Crema Corporal Hidratante', 950, 'crema-corporal', 5],
  ];
  return rows.map(([customer, product, amount, pid, ago]) => ({
    id: uid(),
    date: daysAgo(ago, 13).toISOString(),
    customer,
    product,
    amount,
    items: [],
    stockProductId: pid,
  }));
}

export function createSeedState(): AppState {
  return {
    version: STATE_VERSION,
    products: SEED_PRODUCTS.map((p) => ({ ...p })),
    scans: seedScans(),
    evolution: seedEvolution(),
    adherence: 89,
    cart: [],
    sales: seedSales(),
    notes: {
      doctor: 'Dra. Itzel Canul Pech · Dermatología',
      diagnosis:
        'Mejora progresiva en la barrera cutánea (+12% de hidratación en la última semana). Reducción de la sensibilidad por uso constante de activos de caléndula y limpieza suave.',
      treatment:
        "Noche: Desmaquillante Bifásico K'IN y limpieza con Jabón Líquido Cuidado Suave. Mañana y noche: Crema Facial Hidratante K'IN en rostro y cuello. Después del baño: Crema Corporal Hidratante en zonas secas. Reevaluar en 14 días.",
      updatedAt: daysAgo(2, 11).toISOString(),
    },
    kpis: {
      revenue: 48500,
      revenueGrowth: 12,
      routinesSold: 112,
      unitsSold: { 'crema-facial': 48, desmaquillante: 31, 'jabon-barra': 27, 'crema-corporal': 22, 'jabon-liquido': 19 },
    },
    weekly: {
      current: [8200, 9600, 7400, 11800, 12900, 14200, 6800],
      previous: [7100, 8300, 6900, 9800, 11200, 12600, 5900],
    },
  };
}
