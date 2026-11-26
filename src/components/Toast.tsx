import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

type Kind = 'success' | 'error' | 'info';
interface ToastMsg { id: number; kind: Kind; title: string; body?: string }

const Ctx = createContext<(kind: Kind, title: string, body?: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastMsg[]>([]);
  const push = useCallback((kind: Kind, title: string, body?: string) => {
    const id = Date.now() + Math.random();
    setItems((t) => [...t, { id, kind, title, body }]);
    setTimeout(() => setItems((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-[min(92vw,360px)] flex-col gap-2" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className="pointer-events-auto flex animate-fadeUp items-start gap-3 rounded-2xl border border-arena bg-white p-4 shadow-lg">
            {t.kind === 'error' ? (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-terracota" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-jade-medio" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-jade">{t.title}</p>
              {t.body && <p className="mt-0.5 text-xs text-tinta/70">{t.body}</p>}
            </div>
            <button onClick={() => setItems((x) => x.filter((i) => i.id !== t.id))} className="text-tinta/40 hover:text-tinta" aria-label="Cerrar">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
