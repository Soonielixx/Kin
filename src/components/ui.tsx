import type { ReactNode } from 'react';
import { BotanicalCorner } from './Brand';

export function Card({
  children,
  className = '',
  title,
  subtitle,
  icon,
  action,
  variant = 'plain',
  ornament = true,
}: {
  children: ReactNode;
  className?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  variant?: 'plain' | 'double' | 'jade';
  ornament?: boolean;
}) {
  const border =
    variant === 'double'
      ? 'border border-jade/70 outline outline-1 outline-offset-[3px] outline-oro/60'
      : variant === 'jade'
        ? 'border-2 border-jade'
        : 'border border-arena';
  return (
    <section className={`relative overflow-hidden rounded-2xl bg-white shadow-sm ${border} ${className}`}>
      {ornament && <BotanicalCorner className="-right-3 -top-3" />}
      {(title || action) && (
        <header className="relative flex items-start justify-between gap-3 px-6 pt-5">
          <div className="flex items-start gap-3">
            {icon && <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-jade-claro text-jade">{icon}</span>}
            <div>
              {title && <h2 className="font-serif text-2xl font-semibold leading-tight text-jade">{title}</h2>}
              {subtitle && <p className="mt-0.5 text-sm text-tinta/60">{subtitle}</p>}
            </div>
          </div>
          {action}
        </header>
      )}
      <div className="relative">{children}</div>
    </section>
  );
}

export function Button({
  children,
  className = '',
  variant = 'primary',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'gold' }) {
  const styles =
    variant === 'primary'
      ? 'bg-jade text-white hover:bg-[#173a30] disabled:bg-jade/40'
      : variant === 'gold'
        ? 'bg-oro text-white hover:bg-[#b08920] disabled:bg-oro/40'
        : 'border border-arena bg-white text-jade hover:bg-crema disabled:opacity-50';
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed ${styles} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Anillo de progreso circular. */
export function RingGauge({
  value,
  label,
  caption,
  color = '#C59B27',
  track = '#F4EAD0',
  size = 132,
  display,
}: {
  value: number;
  label?: string;
  caption?: string;
  color?: string;
  track?: string;
  size?: number;
  display?: string;
}) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative w-full" style={{ maxWidth: size, aspectRatio: '1' }}>
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={r} stroke={track} strokeWidth="10" fill="none" />
          <circle
            cx="60" cy="60" r={r} stroke={color} strokeWidth="10" fill="none" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
            style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)' }}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <span className="font-sans text-2xl font-bold text-jade sm:text-3xl">{display ?? `${Math.round(pct)}%`}</span>
        </div>
      </div>
      {label && <p className="mt-2 text-sm font-semibold text-tinta">{label}</p>}
      {caption && <p className="text-xs font-medium text-jade-medio">({caption})</p>}
    </div>
  );
}

/** Arco semicircular para sensibilidad (Baja / Media / Alta). */
export function SemiGauge({ level, label = 'Sensibilidad' }: { level: 'Baja' | 'Media' | 'Alta'; label?: string }) {
  const pos = level === 'Baja' ? 0.2 : level === 'Media' ? 0.52 : 0.85;
  const angle = Math.PI * (1 - pos);
  const nx = 60 + Math.cos(angle) * 40;
  const ny = 62 - Math.sin(angle) * 40;
  const arc = 'M12 62 A48 48 0 0 1 108 62';
  const len = Math.PI * 48;
  return (
    <div className="flex flex-col items-center text-center">
      <svg viewBox="0 0 120 76" className="h-auto w-full max-w-[132px]">
        <defs>
          <linearGradient id="semi" x1="0" x2="1">
            <stop offset="0" stopColor="#2E6F5E" />
            <stop offset=".55" stopColor="#C59B27" />
            <stop offset="1" stopColor="#B85038" />
          </linearGradient>
        </defs>
        <path d={arc} stroke="#F1EBDF" strokeWidth="10" fill="none" strokeLinecap="round" />
        <path
          d={arc} stroke="url(#semi)" strokeWidth="10" fill="none" strokeLinecap="round"
          strokeDasharray={len} strokeDashoffset={len * (1 - pos)}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)' }}
        />
        <line x1="60" y1="62" x2={nx} y2={ny} stroke="#1E463A" strokeWidth="2.5" strokeLinecap="round" style={{ transition: 'all 1s' }} />
        <circle cx="60" cy="62" r="5" fill="#1E463A" />
      </svg>
      <span className="-mt-1 text-2xl font-bold text-jade">{level}</span>
      <p className="mt-1 text-sm font-semibold text-tinta">{label}</p>
    </div>
  );
}

export function Badge({ status }: { status: 'Óptimo' | 'Bajo' | 'Agotado' }) {
  const s =
    status === 'Óptimo' ? 'bg-jade-medio text-white' : status === 'Bajo' ? 'bg-oro text-white' : 'bg-terracota text-white';
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${s}`}>{status}</span>;
}

export function PageTitle({ title, subtitle }: { title: ReactNode; subtitle?: ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="font-serif text-3xl font-semibold text-jade sm:text-4xl">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-tinta/60">{subtitle}</p>}
      <div className="mt-3 h-px w-24 bg-gradient-to-r from-oro to-transparent" />
    </div>
  );
}
