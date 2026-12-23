import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  KeyRound,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { BrandLogo } from '../BrandLogo';

interface AdminLoginProps {
  onEnterDemoMode: () => void;
}

export function AdminLogin({ onEnterDemoMode }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !isSupabaseConfigured) {
      setError(
        'Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env para iniciar sesión con Supabase Auth.'
      );
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError('Correo o contraseña incorrectos. Verifica tus credenciales de administrador.');
      }
    } catch {
      setError('No se pudo conectar con el servicio de autenticación.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen editorial-burdeos-bg flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ff-blush/85 hover:text-ff-bg mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al catálogo público
          </Link>
          <div className="flex justify-center">
            <BrandLogo
              variant="light"
              size="lg"
              imgClassName="h-24 md:h-28 w-auto max-w-none object-contain"
            />
          </div>
          <p className="mt-3 text-xs uppercase tracking-[0.22em] text-ff-coral font-bold">
            Panel de Administración
          </p>
        </div>

        {/* Missing .env Clear Setup Notice */}
        {!isSupabaseConfigured && (
          <div className="rounded-3xl bg-ff-bg border border-ff-coral/50 p-5 shadow-xl space-y-3 text-ff-text">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-ff-cereza shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h2 className="font-serif text-lg font-semibold text-ff-vino">
                  Modo vista previa — Supabase aún no conectado
                </h2>
                <p className="text-xs text-ff-muted leading-relaxed">
                  Para guardar cambios reales en base de datos y subir fotos al Storage, crea un archivo{' '}
                  <code className="rounded bg-ff-blush px-1.5 py-0.5 font-mono text-ff-vino">
                    .env
                  </code>{' '}
                  en la raíz tomando como base{' '}
                  <code className="rounded bg-ff-blush px-1.5 py-0.5 font-mono text-ff-vino">
                    .env.example
                  </code>
                  :
                </p>
                <pre className="rounded-xl bg-ff-burdeos text-ff-bg p-3 text-[11px] overflow-x-auto leading-relaxed">
{`VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-anon`}
                </pre>
                <p className="text-[11px] text-ff-muted">
                  Luego ejecuta <code className="font-mono text-ff-vino">supabase/schema.sql</code> y{' '}
                  <code className="font-mono text-ff-vino">supabase/seed.sql</code> en Supabase SQL Editor y crea tu usuario administrador.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onEnterDemoMode}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-2xl bg-ff-vino text-ff-bg text-sm font-semibold hover:bg-ff-burdeos transition-colors"
            >
              <Eye className="w-4 h-4" />
              Probar panel en modo demostración local
            </button>
          </div>
        )}

        {/* Login Form Card (No public registration) */}
        <div className="rounded-3xl bg-ff-surface border border-ff-border p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="space-y-1">
            <h1 className="font-serif text-2xl font-medium text-ff-text flex items-center gap-2">
              <Lock className="w-5 h-5 text-ff-vino" />
              Acceso exclusivo
            </h1>
            <p className="text-xs text-ff-muted">
              Ingresa con tu correo y contraseña de administrador de Flower Flower.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
              >
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ff-muted" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@flowerflower.ec"
                  className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-ff-border bg-ff-bg/60 text-sm text-ff-text focus:outline-none focus:border-ff-vino focus:bg-ff-surface"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
              >
                Contraseña
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ff-muted" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-ff-border bg-ff-bg/60 text-sm text-ff-text focus:outline-none focus:border-ff-vino focus:bg-ff-surface"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-ff-blush border border-ff-cereza/30 p-3 text-xs font-medium text-ff-cereza">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !isSupabaseConfigured}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-2xl bg-ff-vino text-ff-bg text-sm font-semibold hover:bg-ff-burdeos disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verificando acceso...
                </>
              ) : (
                'Iniciar sesión'
              )}
            </button>
          </form>

          <p className="text-[11px] text-center text-ff-muted pt-2 border-t border-ff-border">
            El registro público está deshabilitado por seguridad.
          </p>
        </div>
      </div>
    </div>
  );
}
