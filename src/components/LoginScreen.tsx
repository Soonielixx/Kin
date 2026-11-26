import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles, X } from 'lucide-react';
import { Isotipo, BotanicalCorner } from './Brand';
import { useAuth } from '../store/AuthStore';
import { useToast } from './Toast';
import { DEMO_USERS, homeFor, type SessionUser } from '../lib/auth';

/**
 * Pantalla de inicio de sesión. Se muestra a pantalla completa cuando no hay sesión
 * y como modal (con botón de cerrar) cuando se abre desde el menú de perfil.
 */
export function LoginScreen({ asModal = false }: { asModal?: boolean }) {
  const { login, loginAs, setLoginOpen, user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!asModal) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setLoginOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [asModal, setLoginOpen]);

  const done = (u: SessionUser | null) => {
    if (!u) {
      setError('Correo o contraseña incorrectos. Usa los accesos rápidos de la demo.');
      return;
    }
    toast('success', `Bienvenida, ${u.name}`, u.role === 'admin' ? 'Sesión de Administrador iniciada.' : 'Sesión de Cliente iniciada.');
    navigate(homeFor(u.role));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    done(login(email, password));
  };

  const card = (
    <div className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl border border-arena bg-white shadow-2xl md:grid-cols-[1fr_1.1fr]">
      {/* Panel de marca */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-jade p-10 text-crema md:flex">
        <BotanicalCorner className="-right-2 -top-2 h-40 w-40 opacity-80" />
        <div className="relative flex items-center gap-3">
          <Isotipo className="h-14 w-14" />
          <span className="font-serif text-4xl font-semibold tracking-[0.12em] text-oro">K'IN</span>
        </div>
        <div className="relative">
          <p className="font-serif text-3xl italic leading-snug text-oro-claro">"Tu piel es el reflejo del sol que llevas dentro."</p>
          <p className="mt-4 text-sm text-crema/70">Dermocosmética orgánica de inspiración maya. Escaneo diario, rutina personalizada y seguimiento dermatológico.</p>
        </div>
        <p className="relative text-[11px] uppercase tracking-[0.25em] text-crema/40">Prototipo de demostración</p>
      </div>

      {/* Formulario */}
      <div className="relative p-7 sm:p-10">
        {asModal && (
          <button onClick={() => setLoginOpen(false)} className="absolute right-4 top-4 rounded-full p-1.5 text-tinta/40 hover:bg-crema hover:text-tinta" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        )}
        <div className="mb-6 flex items-center gap-2 md:hidden">
          <Isotipo className="h-10 w-10" />
          <span className="font-serif text-3xl font-semibold tracking-[0.12em] text-oro">K'IN</span>
        </div>
        <h1 className="font-serif text-3xl font-semibold text-jade">{asModal ? 'Cambiar de cuenta' : 'Inicia sesión'}</h1>
        <p className="mt-1 text-sm text-tinta/60">Elige un perfil de demostración o escribe tus credenciales.</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {DEMO_USERS.map((u) => {
            const current = user?.id === u.id;
            const admin = u.role === 'admin';
            return (
              <button
                key={u.id}
                onClick={() => done(loginAs(u.id))}
                className={`group relative flex flex-col items-start rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                  admin ? 'border-oro/50 bg-oro-claro/40 hover:border-oro' : 'border-jade/30 bg-jade-claro/50 hover:border-jade'
                }`}
              >
                <div className="flex w-full items-center gap-3">
                  <Avatar initials={u.initials} admin={admin} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold leading-tight text-jade">{u.name}</p>
                    <RoleBadge role={u.role} />
                  </div>
                  <ArrowRight className="h-4 w-4 text-jade/40 transition group-hover:translate-x-0.5 group-hover:text-jade" />
                </div>
                <p className="mt-3 text-[11px] text-tinta/55">
                  {u.email} · <span className="font-mono">{u.password}</span>
                </p>
                {current && <span className="absolute right-3 top-2 text-[10px] font-semibold text-jade-medio">Sesión actual</span>}
              </button>
            );
          })}
        </div>

        <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-widest text-tinta/35">
          <span className="h-px flex-1 bg-arena" /> o con tu correo <span className="h-px flex-1 bg-arena" />
        </div>

        <form onSubmit={submit} className="space-y-3" noValidate>
          <label className="relative block">
            <span className="sr-only">Correo</span>
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta/40" />
            <input
              type="email" autoComplete="username" value={email} placeholder="correo@kin.mx"
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              className="w-full rounded-xl border border-arena bg-crema/50 py-3 pl-10 pr-3 text-sm outline-none focus:border-jade focus:bg-white focus:ring-2 focus:ring-jade/15"
            />
          </label>
          <label className="relative block">
            <span className="sr-only">Contraseña</span>
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta/40" />
            <input
              type={showPw ? 'text' : 'password'} autoComplete="current-password" value={password} placeholder="Contraseña"
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              className="w-full rounded-xl border border-arena bg-crema/50 py-3 pl-10 pr-10 text-sm outline-none focus:border-jade focus:bg-white focus:ring-2 focus:ring-jade/15"
            />
            <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-tinta/40 hover:text-jade" aria-label={showPw ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </label>
          {error && <p className="rounded-lg bg-terracota/10 px-3 py-2 text-xs font-medium text-terracota" role="alert">{error}</p>}
          <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-jade py-3 text-sm font-semibold text-white transition hover:bg-[#173a30] active:scale-[0.99]">
            Entrar <ArrowRight className="h-4 w-4" />
          </button>
        </form>
        <p className="mt-5 text-center text-[11px] text-tinta/40">Autenticación simulada en el navegador · sin servidor</p>
      </div>
    </div>
  );

  if (asModal) {
    return (
      <div className="fixed inset-0 z-[70] grid animate-fadeUp place-items-center overflow-y-auto bg-jade/40 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && setLoginOpen(false)}>
        {card}
      </div>
    );
  }
  return <div className="grid min-h-screen place-items-center p-4">{card}</div>;
}

export function Avatar({ initials, admin, size = 'h-10 w-10' }: { initials: string; admin?: boolean; size?: string }) {
  return (
    <div className={`grid ${size} shrink-0 place-items-center rounded-full font-serif text-base font-semibold ring-2 ${admin ? 'bg-gradient-to-br from-oro to-[#a8841f] text-white ring-jade/40' : 'bg-gradient-to-br from-jade to-jade-medio text-oro-claro ring-oro/60'}`}>
      {initials}
    </div>
  );
}

export function RoleBadge({ role }: { role: 'cliente' | 'admin' }) {
  return role === 'admin' ? (
    <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-oro px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
      <ShieldCheck className="h-3 w-3" /> Admin
    </span>
  ) : (
    <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-jade-medio px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
      <Sparkles className="h-3 w-3" /> Cliente
    </span>
  );
}
