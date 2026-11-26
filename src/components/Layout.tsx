import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ScanFace, Sparkles, Stethoscope, BarChart3, RotateCcw, ShoppingBag, ChevronDown, LogOut, Repeat, UserRound, Check } from 'lucide-react';
import { Logo } from './Brand';
import { useStore } from '../store/AppStore';
import { useAuth } from '../store/AuthStore';
import { useToast } from './Toast';
import { Avatar, RoleBadge } from './LoginScreen';
import { DEMO_USERS, homeFor } from '../lib/auth';

const ALL_TABS = [
  { to: '/escaner', label: 'Escáner Diario', icon: ScanFace, adminOnly: false },
  { to: '/rutina', label: 'Mi Rutina', icon: Sparkles, adminOnly: false },
  { to: '/medico', label: 'Portal Médico', icon: Stethoscope, adminOnly: false },
  { to: '/admin', label: 'Ventas & Admin', icon: BarChart3, adminOnly: true },
];

export function Header() {
  const { state } = useStore();
  const { isAdmin } = useAuth();
  const TABS = ALL_TABS.filter((t) => !t.adminOnly || isAdmin);
  const cartCount = state.cart.reduce((t, c) => t + c.qty, 0);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-arena bg-crema/90 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-4 px-4 sm:px-6">
        <NavLink to="/escaner" aria-label="K'IN inicio" className="shrink-0">
          <Logo />
        </NavLink>
        <nav className="ml-auto hidden items-stretch gap-1 self-stretch md:flex" aria-label="Principal">
          {TABS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `relative flex items-center gap-2 px-3 text-sm font-semibold transition lg:px-4 ${
                  isActive ? 'text-jade after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-full after:bg-oro' : 'text-tinta/55 hover:text-jade'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
              {to === '/rutina' && cartCount > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-oro px-1.5 text-[10px] font-bold text-white">{cartCount}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 border-l border-arena pl-3 sm:gap-3 sm:pl-4 md:ml-2">
          <NavLink to="/rutina" className="relative md:hidden" aria-label="Carrito">
            <ShoppingBag className="h-5 w-5 text-jade" />
            {cartCount > 0 && <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-oro px-1 text-[9px] font-bold text-white">{cartCount}</span>}
          </NavLink>
          <ProfileMenu />
        </div>
      </div>
      {/* Navegación móvil */}
      <nav className="flex overflow-x-auto border-t border-arena md:hidden" aria-label="Principal móvil">
        {TABS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-1 shrink-0 flex-col items-center gap-0.5 whitespace-nowrap px-3 py-2 text-[11px] font-semibold ${
                isActive ? 'border-b-[3px] border-oro text-jade' : 'border-b-[3px] border-transparent text-tinta/50'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

function ProfileMenu() {
  const { user, loginAs, logout, setLoginOpen } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;
  const admin = user.role === 'admin';

  const switchTo = (id: string) => {
    setOpen(false);
    if (id === user.id) return;
    const u = loginAs(id);
    if (u) {
      toast('success', `Perfil cambiado a ${u.name}`, u.role === 'admin' ? 'Modo Administrador activo.' : 'Modo Cliente activo.');
      navigate(homeFor(u.role));
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition hover:bg-white/80"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <div className="relative">
          <Avatar initials={user.initials} admin={admin} />
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-crema bg-emerald-500" title="Sesión activa" />
        </div>
        <div className="hidden text-left leading-tight lg:block">
          <p className="text-sm font-semibold text-jade">{user.name}</p>
          <RoleBadge role={user.role} />
        </div>
        <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase text-white lg:hidden ${admin ? 'bg-oro' : 'bg-jade-medio'}`}>{admin ? 'Admin' : 'Cliente'}</span>
        <ChevronDown className={`h-4 w-4 text-jade/60 transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 top-[calc(100%+10px)] z-50 w-72 origin-top-right animate-fadeUp overflow-hidden rounded-2xl border border-arena bg-white shadow-xl">
          <div className="flex items-center gap-3 border-b border-arena bg-crema/60 p-4">
            <Avatar initials={user.initials} admin={admin} size="h-11 w-11" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-jade">{user.name}</p>
              <p className="truncate text-[11px] text-tinta/55">{user.email}</p>
              <RoleBadge role={user.role} />
            </div>
          </div>
          <p className="px-4 pb-1 pt-3 text-[10px] font-bold uppercase tracking-widest text-tinta/40">Cambiar de perfil</p>
          {DEMO_USERS.map((u) => (
            <button key={u.id} role="menuitem" onClick={() => switchTo(u.id)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-crema">
              <Avatar initials={u.initials} admin={u.role === 'admin'} size="h-8 w-8" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-jade">{u.name}</p>
                <p className="text-[11px] text-tinta/50">{u.role === 'admin' ? 'Administrador' : 'Cliente'}</p>
              </div>
              {u.id === user.id ? <Check className="h-4 w-4 text-jade-medio" /> : <Repeat className="h-3.5 w-3.5 text-tinta/30" />}
            </button>
          ))}
          <div className="mt-1 border-t border-arena py-1">
            <button role="menuitem" onClick={() => { setOpen(false); setLoginOpen(true); }} className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-tinta/75 hover:bg-crema">
              <UserRound className="h-4 w-4" /> Iniciar sesión con otra cuenta
            </button>
            <button
              role="menuitem"
              onClick={() => { setOpen(false); logout(); toast('info', 'Sesión cerrada', 'Hasta pronto.'); }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-terracota hover:bg-terracota/5"
            >
              <LogOut className="h-4 w-4" /> Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Footer() {
  const { reset } = useStore();
  const toast = useToast();
  return (
    <footer className="mt-16 border-t border-arena bg-white/60">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-center sm:flex-row sm:text-left">
        <div>
          <p className="font-serif text-lg italic text-jade">"Tu piel es el reflejo del sol que llevas dentro."</p>
          <p className="text-xs text-tinta/50">© {new Date().getFullYear()} K'IN · Cosmética dermatológica orgánica de inspiración maya · Prototipo de demostración</p>
        </div>
        <button
          onClick={() => {
            if (window.confirm('¿Restablecer todos los datos de demostración? Se borrarán escaneos, pedidos y notas guardadas.')) {
              reset();
              toast('success', 'Datos restablecidos', 'La demo volvió a su estado inicial.');
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] text-tinta/40 transition hover:bg-crema hover:text-tinta/70"
        >
          <RotateCcw className="h-3 w-3" /> Restablecer datos de demostración
        </button>
      </div>
    </footer>
  );
}
