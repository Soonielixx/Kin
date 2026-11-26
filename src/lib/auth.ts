export type Role = 'cliente' | 'admin';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  initials: string;
  title: string;
}

/**
 * Usuarios de demostración. Autenticación 100 % simulada en el navegador:
 * NO usar este esquema en producción (las credenciales viajan en el bundle).
 */
export const DEMO_USERS: DemoUser[] = [
  {
    id: 'sofia',
    name: 'Sofía Mendoza',
    email: 'cliente@kin.mx',
    password: '1234',
    role: 'cliente',
    initials: 'SM',
    title: 'Paciente · Plan de cuidado diario',
  },
  {
    id: 'admin',
    name: "Admin K'IN",
    email: 'admin@kin.mx',
    password: 'admin',
    role: 'admin',
    initials: 'AK',
    title: 'Administración general',
  },
];

export type SessionUser = Omit<DemoUser, 'password'>;

const KEY = 'kin-session-v1';

export function findUser(email: string, password: string): SessionUser | null {
  const u = DEMO_USERS.find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password);
  return u ? strip(u) : null;
}

export function userById(id: string): SessionUser | null {
  const u = DEMO_USERS.find((x) => x.id === id);
  return u ? strip(u) : null;
}

function strip({ password: _pw, ...rest }: DemoUser): SessionUser {
  void _pw;
  return rest;
}

export function loadSession(): SessionUser | null {
  try {
    const id = localStorage.getItem(KEY);
    return id ? userById(id) : null;
  } catch {
    return null;
  }
}

export function saveSession(user: SessionUser | null): void {
  try {
    if (user) localStorage.setItem(KEY, user.id);
    else localStorage.removeItem(KEY);
  } catch {
    /* storage no disponible: la sesión vive sólo en memoria */
  }
}

export const homeFor = (role: Role) => (role === 'admin' ? '/admin' : '/escaner');
