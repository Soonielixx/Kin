export type Sensitivity = 'Baja' | 'Media';

export type ProductArtKind = 'crema-facial' | 'crema-corporal' | 'desmaquillante' | 'jabon-liquido' | 'jabon-barra';

export interface Product {
  id: string;
  name: string;
  shortName: string;
  price: number;
  stock: number;
  description: string;
  art: ProductArtKind;
  /** Orden natural dentro de una rutina (1 = primero en aplicarse). */
  routineOrder: number;
  step: string;
  size: string;
}

export interface Scan {
  id: string;
  date: string; // ISO
  hydration: number;
  luminosity: number;
  sensitivity: Sensitivity;
  barrier: number;
  image: string; // data URL (jpeg de la cámara o svg de simulación)
  simulated: boolean;
}

export interface EvolutionPoint {
  date: string; // YYYY-MM-DD
  hydration: number;
  barrier: number;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface SaleItem {
  productId: string;
  name: string;
  qty: number;
  price: number;
}

export interface Sale {
  id: string;
  date: string;
  customer: string;
  product: string;
  amount: number;
  items: SaleItem[];
  /** Producto cuyo inventario define el badge de stock de la fila. */
  stockProductId: string;
  demo?: boolean;
}

export interface MedicalNotes {
  doctor: string;
  diagnosis: string;
  treatment: string;
  updatedAt: string;
}

export interface Kpis {
  revenue: number;
  revenueGrowth: number;
  routinesSold: number;
  unitsSold: Record<string, number>;
}

export interface WeeklySales {
  current: number[]; // Lun..Dom
  previous: number[];
}

export interface AppState {
  version: number;
  products: Product[];
  scans: Scan[];
  evolution: EvolutionPoint[];
  adherence: number;
  cart: CartItem[];
  sales: Sale[];
  notes: MedicalNotes;
  kpis: Kpis;
  weekly: WeeklySales;
}
