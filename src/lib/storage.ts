import type { AppState } from './types';
import { createSeedState, STATE_VERSION } from './seed';

export const STORAGE_KEY = 'kin-demo-state-v1';
const KEY = STORAGE_KEY;
const MAX_SCANS = 24; // evita exceder la cuota de localStorage con fotos base64

export function parseState(raw: string): AppState | null {
  try {
    const parsed = JSON.parse(raw) as AppState;
    return parsed && parsed.version === STATE_VERSION && Array.isArray(parsed.products) ? parsed : null;
  } catch {
    return null;
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && parsed.version === STATE_VERSION && Array.isArray(parsed.products)) return parsed;
    }
  } catch {
    /* datos corruptos o storage no disponible: se usa la semilla */
  }
  const seed = createSeedState();
  saveState(seed);
  return seed;
}

export function saveState(state: AppState): void {
  const trimmed: AppState = { ...state, scans: state.scans.slice(0, MAX_SCANS) };
  try {
    localStorage.setItem(KEY, JSON.stringify(trimmed));
  } catch {
    // Cuota excedida: se conservan sólo los escaneos más recientes.
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...trimmed, scans: trimmed.scans.slice(0, 6) }));
    } catch {
      /* modo privado sin storage: la demo sigue funcionando en memoria */
    }
  }
}

export function resetState(): AppState {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* noop */
  }
  const seed = createSeedState();
  saveState(seed);
  return seed;
}
