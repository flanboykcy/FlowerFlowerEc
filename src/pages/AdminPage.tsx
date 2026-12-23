import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import {
  AlertTriangle,
  ExternalLink,
  Flower2,
  FolderTree,
  Gift,
  Loader2,
  LogOut,
  Sliders,
} from 'lucide-react';
import { AdminLogin } from '../components/admin/AdminLogin';
import { CategoriesTab } from '../components/admin/CategoriesTab';
import { ExtrasTab } from '../components/admin/ExtrasTab';
import { ProductsTab } from '../components/admin/ProductsTab';
import { SiteConfigTab } from '../components/admin/SiteConfigTab';
import { BrandLogo } from '../components/BrandLogo';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

type AdminTab = 'ramos' | 'extras' | 'categorias' | 'config';

export function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(isSupabaseConfigured);
  const [demoUnlocked, setDemoUnlocked] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('ramos');

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) {
      setCheckingAuth(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session ?? null);
        setCheckingAuth(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      if (mounted) {
        setSession(next);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    if (supabase && isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setDemoUnlocked(false);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-ff-bg flex items-center justify-center">
        <div className="flex items-center gap-3 text-ff-vino font-medium">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Verificando sesión...</span>
        </div>
      </div>
    );
  }

  const isAuthorized = isSupabaseConfigured ? Boolean(session) : demoUnlocked;

  if (!isAuthorized) {
    return <AdminLogin onEnterDemoMode={() => setDemoUnlocked(true)} />;
  }

  return (
    <div className="min-h-screen bg-ff-bg text-ff-text flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-ff-burdeos text-ff-bg border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo variant="light" size="sm" />
            <span className="hidden sm:inline-flex rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-ff-blush">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-white/10 text-ff-bg text-xs font-semibold hover:bg-white/20 transition-colors"
            >
              <span>Ver tienda</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full border border-white/20 text-ff-bg text-xs font-semibold hover:bg-white/10 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Demo Banner when .env is not configured */}
      {!isSupabaseConfigured && (
        <div className="bg-ff-blush border-b border-ff-coral/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2.5 text-xs text-ff-vino">
            <AlertTriangle className="w-4 h-4 text-ff-cereza shrink-0" />
            <p>
              <strong>Modo vista previa local:</strong> los cambios se guardan solo en memoria mientras navegas. Conecta{' '}
              <code className="font-mono font-bold">.env</code> con tus credenciales de Supabase para persistencia real y Storage.
            </p>
          </div>
        </div>
      )}

      {/* Responsive Tab Navigation */}
      <div className="bg-ff-surface border-b border-ff-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Secciones de administración"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2.5"
          >
            <button
              type="button"
              onClick={() => setActiveTab('ramos')}
              className={`shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'ramos'
                  ? 'bg-ff-vino text-ff-bg shadow-sm'
                  : 'text-ff-muted hover:bg-ff-blush hover:text-ff-vino'
              }`}
            >
              <Flower2 className="w-4 h-4" />
              <span>Ramos / Catálogo</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('extras')}
              className={`shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'extras'
                  ? 'bg-ff-vino text-ff-bg shadow-sm'
                  : 'text-ff-muted hover:bg-ff-blush hover:text-ff-vino'
              }`}
            >
              <Gift className="w-4 h-4" />
              <span>Extras</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('categorias')}
              className={`shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'categorias'
                  ? 'bg-ff-vino text-ff-bg shadow-sm'
                  : 'text-ff-muted hover:bg-ff-blush hover:text-ff-vino'
              }`}
            >
              <FolderTree className="w-4 h-4" />
              <span>Categorías y Códigos</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('config')}
              className={`shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'config'
                  ? 'bg-ff-vino text-ff-bg shadow-sm'
                  : 'text-ff-muted hover:bg-ff-blush hover:text-ff-vino'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Portada y Configuración</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'ramos' && <ProductsTab />}
        {activeTab === 'extras' && <ExtrasTab />}
        {activeTab === 'categorias' && <CategoriesTab />}
        {activeTab === 'config' && <SiteConfigTab />}
      </main>
    </div>
  );
}
