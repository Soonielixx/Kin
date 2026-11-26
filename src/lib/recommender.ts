import type { Product, Scan } from './types';

export interface Recommendation {
  product: Product;
  reason: string;
  score: number;
}

/**
 * Recomendador por reglas: puntúa cada producto según el último diagnóstico y
 * devuelve los 3 mejores ordenados como rutina (orden natural de aplicación).
 * Los agotados NO se ocultan: la tienda los muestra bloqueados con etiqueta "Agotado".
 */
export function recommendRoutine(products: Product[], scan: Scan | undefined): Recommendation[] {
  const h = scan?.hydration ?? 74;
  const l = scan?.luminosity ?? 82;
  const s = scan?.sensitivity ?? 'Baja';

  const rules: Record<string, () => [number, string]> = {
    'crema-facial': () => [55 + (88 - h) * 2, h < 75 ? `Tu hidratación (${h}%) necesita activos humectantes mañana y noche.` : 'Mantiene tu hidratación óptima durante todo el día.'],
    desmaquillante: () => [48 + (s === 'Media' ? 18 : 6) + (l < 80 ? 8 : 0), 'Retira impurezas y maquillaje sin frotar, ideal para devolver luminosidad.'],
    'jabon-liquido': () => [44 + (s === 'Media' ? 30 : 8), s === 'Media' ? 'Fórmula suave que no altera tu piel sensible.' : 'Limpieza diaria que respeta tu barrera cutánea.'],
    'jabon-barra': () => [40 + (s === 'Baja' ? 22 : 0) + (h >= 75 ? 6 : 0), 'Limpieza nutritiva con avena y miel para piel equilibrada.'],
    'crema-corporal': () => [36 + (h < 72 ? 24 : 0), 'Extiende la hidratación al resto del cuerpo después del baño.'],
  };

  // Un solo limpiador por rutina: se descarta el de menor puntaje.
  const scored = products
    .map((p) => {
      const [score, reason] = rules[p.id]?.() ?? [20, p.description];
      return { product: p, score, reason };
    })
    .sort((a, b) => b.score - a.score);
  const seenSteps = new Set<string>();
  const unique = scored.filter((r) => {
    if (r.product.step === 'Limpiar') {
      if (seenSteps.has('Limpiar')) return false;
      seenSteps.add('Limpiar');
    }
    return true;
  });

  return unique
    .slice(0, 3)
    .sort((a, b) => a.product.routineOrder - b.product.routineOrder);
}
