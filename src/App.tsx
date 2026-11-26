import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, type ReactNode } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { AppStoreProvider } from './store/AppStore';
import { AuthProvider, useAuth } from './store/AuthStore';
import { ToastProvider, useToast } from './components/Toast';
import { Footer, Header } from './components/Layout';
import { LoginScreen } from './components/LoginScreen';
import { Card, Button } from './components/ui';
import { homeFor } from './lib/auth';
import Scanner from './pages/Scanner';
import Routine from './pages/Routine';
import Medical from './pages/Medical';
import Admin from './pages/Admin';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

/** Bloquea rutas exclusivas de Administrador para el perfil Cliente. */
function RequireAdmin({ children }: { children: ReactNode }) {
  const { isAdmin, loginAs } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  if (isAdmin) return <>{children}</>;
  return (
    <div className="mx-auto max-w-lg py-10">
      <Card variant="double">
        <div className="flex flex-col items-center px-8 py-10 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-oro-claro text-oro"><Lock className="h-7 w-7" /></span>
          <h1 className="mt-4 font-serif text-3xl font-semibold text-jade">Acceso restringido</h1>
          <p className="mt-2 text-sm text-tinta/60">El panel de Ventas &amp; Administración sólo está disponible para el perfil Administrador.</p>
          <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row">
            <Button variant="ghost" className="flex-1" onClick={() => navigate('/escaner')}>Volver al escáner</Button>
            <Button
              variant="gold"
              className="flex-1"
              onClick={() => {
                loginAs('admin');
                toast('success', "Perfil cambiado a Admin K'IN", 'Modo Administrador activo.');
              }}
            >
              <ShieldCheck className="h-4 w-4" /> Entrar como Admin
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

function Shell() {
  const { user, loginOpen } = useAuth();
  if (!user) return <LoginScreen />;
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollTop />
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-4 pt-[140px] sm:px-6 md:pt-[104px]">
        <Routes>
          <Route path="/" element={<Navigate to={homeFor(user.role)} replace />} />
          <Route path="/escaner" element={<Scanner />} />
          <Route path="/rutina" element={<Routine />} />
          <Route path="/medico" element={<Medical />} />
          <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
          <Route path="*" element={<Navigate to={homeFor(user.role)} replace />} />
        </Routes>
      </main>
      <Footer />
      {loginOpen && <LoginScreen asModal />}
    </div>
  );
}

export default function App() {
  return (
    // HashRouter (#/ruta) = equivalente a useHash: true; evita 404 al recargar en GitHub Pages.
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <AppStoreProvider>
          <ToastProvider>
            <Shell />
          </ToastProvider>
        </AppStoreProvider>
      </AuthProvider>
    </HashRouter>
  );
}
