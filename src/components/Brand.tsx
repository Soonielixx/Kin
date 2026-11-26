/** Isotipo K'IN: perfil femenino maya con rayos solares y serpiente. */
export function Isotipo({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke="#C59B27" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {/* rayos de sol */}
      <g strokeWidth="1.8">
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
          const r1 = 24, r2 = i % 2 ? 28 : 30.5;
          return <line key={i} x1={32 + Math.cos(a) * r1} y1={30 + Math.sin(a) * r1} x2={32 + Math.cos(a) * r2} y2={30 + Math.sin(a) * r2} />;
        })}
      </g>
      <circle cx="32" cy="30" r="21" strokeWidth="1.6" />
      {/* perfil femenino estilizado (mirando a la izquierda) */}
      <path
        strokeWidth="2"
        d="M38 13c-6-1-11 2-12.5 7.5l-2.2 3.6 2 .9-.6 2.6 1.6.8-.9 1.9c-.5 1.3.6 2.4 2.2 2.2l2.6-.3c.4 2.8-.4 5.4-2.2 7.8"
      />
      {/* tocado / cabello */}
      <path strokeWidth="2" d="M38 13c6 1.5 9 6.5 8.6 12.5-.3 5-3 8.6-6.6 11" />
      <path strokeWidth="1.4" d="M35 17.5c3.4.4 5.8 3 5.9 6.6" />
      <circle cx="30.4" cy="21.6" r=".9" fill="#C59B27" stroke="none" />
      {/* serpiente */}
      <path strokeWidth="2" d="M14 50c4-4 8-4 11 0s7 4 10 0 7-4 10 0c2 2.5 4.5 3 6.5 1.5" />
      <path strokeWidth="1.6" d="M51.5 51.5l2-2.3M51.5 51.5l2.6.9" />
    </svg>
  );
}

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <Isotipo className="h-11 w-11" />
      <div className="leading-none">
        <span className="font-serif text-[28px] font-semibold tracking-[0.12em] text-oro">K'IN</span>
        <span className="mt-0.5 hidden text-[9px] sm:block font-medium uppercase tracking-[0.28em] text-jade/60">Dermocosmética orgánica</span>
      </div>
    </div>
  );
}

/** Ramita botánica para esquinas de tarjetas. */
export function BotanicalCorner({ className = '', flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`pointer-events-none absolute h-24 w-24 ${className}`}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      fill="none"
      aria-hidden
    >
      <g stroke="#C59B27" strokeWidth="1.1" strokeLinecap="round" opacity=".55">
        <path d="M118 2C88 10 60 30 42 60 30 80 22 98 18 118" />
        {[
          [96, 12, -28], [78, 24, -40], [62, 40, -48], [50, 56, -58], [40, 74, -66], [32, 92, -72],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <path d="M0 0c6-8 16-10 24-6-6 8-16 10-24 6z" fill="#E6D8C3" fillOpacity=".55" />
            <path d="M0 0l20-4" />
          </g>
        ))}
        {[
          [88, 22, 120], [70, 36, 110], [56, 52, 104], [44, 70, 98],
        ].map(([x, y, r], i) => (
          <g key={`b${i}`} transform={`translate(${x} ${y}) rotate(${r})`}>
            <path d="M0 0c5-6 12-8 18-5-5 6-12 8-18 5z" fill="#F4EAD0" fillOpacity=".7" />
          </g>
        ))}
      </g>
    </svg>
  );
}
