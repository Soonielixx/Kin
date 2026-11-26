/** Malla facial geométrica con puntos nodales (frente, pómulos, mentón). */
const NODES: [number, number][] = [
  [50, 20], [38, 24], [62, 24], // frente
  [32, 36], [68, 36], // sienes
  [40, 42], [60, 42], // ojos
  [50, 50], // nariz
  [34, 54], [66, 54], // pómulos
  [42, 66], [58, 66], // comisuras
  [50, 76], // mentón
];
const EDGES: [number, number][] = [
  [0, 1], [0, 2], [1, 3], [2, 4], [1, 5], [2, 6], [0, 5], [0, 6], [5, 6], [5, 7], [6, 7],
  [3, 5], [4, 6], [3, 8], [4, 9], [5, 8], [6, 9], [7, 8], [7, 9], [8, 10], [9, 11], [7, 10], [7, 11],
  [10, 11], [10, 12], [11, 12],
];

export function MeshOverlay({ active = true, className = '' }: { active?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden>
      <ellipse cx="50" cy="48" rx="22" ry="31" fill="none" stroke="#C59B27" strokeOpacity=".55" strokeWidth=".5" strokeDasharray="1.5 1.5" />
      <g stroke="#F4EAD0" strokeOpacity={active ? 0.75 : 0.5} strokeWidth=".35">
        {EDGES.map(([a, b], i) => (
          <line key={i} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} />
        ))}
      </g>
      {NODES.map(([x, y], i) => (
        <circle
          key={i} cx={x} cy={y} r={[0, 8, 9].includes(i) ? 1.4 : 0.9} fill="#C59B27"
          className={active ? 'animate-pulseDot' : ''}
          style={{ animationDelay: `${(i % 5) * 0.2}s` }}
        />
      ))}
    </svg>
  );
}

/** Esquinas doradas tipo visor. */
export function ViewfinderCorners() {
  const c = 'absolute h-10 w-10 border-oro';
  return (
    <div className="pointer-events-none absolute inset-x-6 bottom-20 top-6">
      <span className={`${c} left-0 top-0 rounded-tl-xl border-l-[3px] border-t-[3px]`} />
      <span className={`${c} right-0 top-0 rounded-tr-xl border-r-[3px] border-t-[3px]`} />
      <span className={`${c} bottom-0 left-0 rounded-bl-xl border-b-[3px] border-l-[3px]`} />
      <span className={`${c} bottom-0 right-0 rounded-br-xl border-b-[3px] border-r-[3px]`} />
    </div>
  );
}
