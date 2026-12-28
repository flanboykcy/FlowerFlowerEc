import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  Menu,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {
  GRUPOS_MENU_META,
  type Categoria,
  type GrupoMenu,
  type Producto,
} from '../types/catalog';
import { BUDGET_PRESETS } from '../utils/budget';
import { getProductSubLabel } from '../utils/desayunos';
import { formatProductPriceRange } from '../utils/format';
import { useStoreHours } from '../hooks/useStoreHours';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  categorias: Categoria[];
  productos: Producto[];
  activeCategoryId: string | 'all' | 'ofertas';
  onSelectCategory: (categoryId: string | 'all' | 'ofertas') => void;
  onSelectBudgetPreset: (min: string, max: string) => void;
  onJumpToFilters: () => void;
  onSelectFeaturedProduct: (producto: Producto) => void;
}

const MENU_GROUPS: GrupoMenu[] = ['ocasion', 'temporada', 'estilo'];

export function Header({
  categorias,
  productos,
  activeCategoryId,
  onSelectCategory,
  onSelectBudgetPreset,
  onJumpToFilters,
  onSelectFeaturedProduct,
}: HeaderProps) {
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<GrupoMenu | null>('ocasion');

  const megaRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const hours = useStoreHours();

  const activeCategories = useMemo(
    () => categorias.filter((c) => c.activo).sort((a, b) => a.orden - b.orden),
    [categorias]
  );

  const groupedCategories = useMemo(() => {
    const map: Record<GrupoMenu, Categoria[]> = {
      ocasion: [],
      temporada: [],
      estilo: [],
    };
    for (const cat of activeCategories) {
      if (map[cat.grupo_menu]) {
        map[cat.grupo_menu].push(cat);
      }
    }
    return map;
  }, [activeCategories]);

  const featuredProduct = useMemo(() => {
    return (
      productos.find(
        (p) =>
          p.estado === 'disponible' &&
          (p.etiqueta === 'Top' || p.etiqueta === 'Destacado')
      ) ??
      productos.find((p) => p.estado === 'disponible') ??
      productos[0] ??
      null
    );
  }, [productos]);

  const featuredCategory = useMemo(
    () =>
      activeCategories.find((c) => c.id === featuredProduct?.categoria_id) ??
      null,
    [activeCategories, featuredProduct]
  );

  const quickShortcuts = useMemo(() => {
    const findBySlug = (slug: string) =>
      activeCategories.find((c) => c.slug === slug) ?? null;
    return [
      { label: 'Amor', cat: findBySlug('amor-y-aniversarios'), badge: null },
      { label: 'Cumpleaños', cat: findBySlug('cumpleanos'), badge: 'TOP' },
      { label: 'Flores Amarillas', cat: findBySlug('flores-amarillas'), badge: null },
      { label: 'Pésame', cat: findBySlug('pesame-funebre'), badge: null },
    ].filter((s) => s.cat !== null);
  }, [activeCategories]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    }
    function handleClickOutside(e: MouseEvent) {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleMegaEnter = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMegaOpen(true);
  };

  const handleMegaLeave = () => {
    closeTimerRef.current = window.setTimeout(() => {
      setMegaOpen(false);
    }, 150);
  };

  const chooseCategoryAndScroll = (id: string | 'all' | 'ofertas') => {
    onSelectCategory(id);
    setMegaOpen(false);
    setMobileOpen(false);
    document.body.style.overflow = '';
    window.requestAnimationFrame(() => {
      document
        .getElementById('catalogo')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const chooseBudgetAndScroll = (min: string, max: string) => {
    onSelectBudgetPreset(min, max);
    setMobileOpen(false);
    document.body.style.overflow = '';
    window.requestAnimationFrame(() => {
      document
        .getElementById('catalogo')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const scrollToSection = (sectionId: string) => {
    setMegaOpen(false);
    setMobileOpen(false);
    document.body.style.overflow = '';
    window.requestAnimationFrame(() => {
      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#FFF8F3]/95 backdrop-blur-md border-b border-[#EEDFD6] shadow-ff-soft">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex h-16 md:h-[72px] items-center justify-between gap-4 lg:gap-6">
            {/* Left: Mobile Menu Trigger + Logo */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Abrir menú de navegación"
                className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] -ml-1.5 rounded-xl text-ff-vino hover:bg-ff-blush/80 transition-colors shrink-0"
              >
                <Menu className="w-6 h-6" />
              </button>
              <a
                href="#inicio"
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="p-0 flex items-center h-11 sm:h-12 md:h-14 overflow-hidden shrink-0 focus:outline-none"
                aria-label="Florería Flower Flower — Inicio"
              >
                <BrandLogo
                  variant="dark"
                  imgClassName="h-[74px] sm:h-[84px] lg:h-[96px] xl:h-[108px] w-auto max-w-none object-contain"
                />
              </a>
            </div>

            {/* Center: Desktop Mega-Menu + Quick Direct Links */}
            <nav
              aria-label="Navegación principal"
              className="hidden lg:flex items-center gap-3 lg:gap-5 whitespace-nowrap"
            >
              <div
                ref={megaRef}
                className="static"
                onMouseEnter={handleMegaEnter}
                onMouseLeave={handleMegaLeave}
              >
                <button
                  type="button"
                  onClick={() => setMegaOpen((prev) => !prev)}
                  aria-expanded={megaOpen}
                  className={`select-none inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full text-sm font-semibold transition-colors ${
                    megaOpen
                      ? 'bg-ff-vino text-ff-bg'
                      : 'bg-ff-blush/80 text-ff-vino hover:bg-ff-vino hover:text-ff-bg'
                  }`}
                >
                  <span>Catálogo</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      megaOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Wide Visual Mega-Menu Panel anchored cleanly below sticky header */}
                {megaOpen && (
                  <div className="absolute left-0 right-0 top-full pt-2 px-4 sm:px-6 lg:px-8 z-50">
                    <div className="mx-auto max-w-6xl rounded-3xl bg-ff-surface border border-ff-border shadow-ff-mega p-7">
                      <div className="grid grid-cols-12 gap-7">
                        {/* 3 Category Columns */}
                        <div className="col-span-8 grid grid-cols-3 gap-6">
                          {MENU_GROUPS.map((group) => (
                            <div key={group} className="space-y-3">
                              <div className="pb-2 border-b border-ff-border">
                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-ff-vino">
                                  {GRUPOS_MENU_META[group].label}
                                </p>
                              </div>
                              <ul className="space-y-1">
                                {groupedCategories[group].map((cat) => {
                                  const isSelected = activeCategoryId === cat.id;
                                  return (
                                    <li key={cat.id}>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          chooseCategoryAndScroll(cat.id)
                                        }
                                        className={`select-none w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left text-sm transition-colors ${
                                          isSelected
                                            ? 'bg-ff-blush text-ff-vino font-semibold'
                                            : 'text-ff-text hover:bg-ff-bg hover:text-ff-vino'
                                        }`}
                                      >
                                        <span className="truncate">
                                          {cat.nombre}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 shrink-0">
                                          {cat.badge && (
                                            <span className="rounded-full bg-ff-cereza px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                                              {cat.badge}
                                            </span>
                                          )}
                                          <span className="text-[10px] font-semibold tracking-wider text-ff-muted bg-ff-bg border border-ff-border rounded px-1.5 py-0.5">
                                            {cat.prefijo_codigo}
                                          </span>
                                        </span>
                                      </button>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          ))}

                          {/* Bottom row inside columns */}
                          <div className="col-span-3 pt-4 mt-1 border-t border-ff-border flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => chooseCategoryAndScroll('all')}
                                className="select-none inline-flex items-center gap-1.5 rounded-full bg-ff-vino px-4 py-2 text-xs font-semibold text-ff-bg hover:bg-ff-burdeos transition-colors"
                              >
                                Ver todo el catálogo ({productos.length})
                              </button>
                              <button
                                type="button"
                                onClick={() => chooseCategoryAndScroll('ofertas')}
                                className="select-none inline-flex items-center gap-1.5 rounded-full bg-ff-blush px-4 py-2 text-xs font-semibold text-ff-vino hover:bg-ff-cereza hover:text-white transition-colors"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                Ofertas especiales
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => scrollToSection('galeria')}
                              className="text-xs font-semibold text-ff-vino hover:text-ff-cereza inline-flex items-center gap-1"
                            >
                              Galería & Decoración
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Right Column: Featured Bouquet Card */}
                        {featuredProduct && (
                          <div className="col-span-4 border-l border-ff-border pl-6 flex flex-col">
                            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ff-muted mb-3">
                              Ramo Destacado
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setMegaOpen(false);
                                onSelectFeaturedProduct(featuredProduct);
                              }}
                              className="group relative flex-1 rounded-2xl overflow-hidden bg-ff-burdeos text-left focus:outline-none focus:ring-2 focus:ring-ff-vino"
                            >
                              <div className="aspect-[4/5] w-full overflow-hidden">
                                <img
                                  src={
                                    featuredProduct.imagen_url ||
                                    '/demo/cum-001.jpg'
                                  }
                                  alt={featuredProduct.titulo}
                                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                              </div>
                              <div className="absolute inset-0 bg-gradient-to-t from-ff-burdeos/95 via-ff-burdeos/25 to-transparent" />
                              <span className="absolute top-3 left-3 rounded-full bg-ff-burdeos/90 px-2.5 py-1 text-[11px] font-bold tracking-wider text-ff-bg border border-white/15">
                                {featuredProduct.codigo}
                              </span>
                              {featuredProduct.etiqueta && (
                                <span className="absolute top-3 right-3 rounded-full bg-ff-cereza px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                                  {featuredProduct.etiqueta}
                                </span>
                              )}
                              <div className="absolute bottom-0 inset-x-0 p-4 text-ff-bg">
                                <p className="text-[11px] uppercase tracking-widest text-ff-blush/85">
                                  {featuredCategory?.nombre ??
                                    getProductSubLabel(
                                      featuredProduct.tipo_flor,
                                      featuredCategory
                                    )}
                                </p>
                                <p className="font-serif text-lg font-medium leading-snug mt-0.5">
                                  {featuredProduct.titulo}
                                </p>
                                <div className="mt-2 flex items-center justify-between">
                                  <span className="text-sm font-semibold text-ff-bg">
                                    {formatProductPriceRange(featuredProduct)}
                                  </span>
                                  <span className="text-xs font-medium text-ff-coral group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                                    Ver ramo{' '}
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                  </span>
                                </div>
                              </div>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {quickShortcuts.map(({ label, cat, badge }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => cat && chooseCategoryAndScroll(cat.id)}
                  className={`select-none inline-flex items-center gap-1.5 min-h-[44px] px-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                    cat && activeCategoryId === cat.id
                      ? 'text-ff-vino bg-ff-blush/70 font-semibold px-3'
                      : 'text-ff-text hover:text-ff-vino hover:bg-ff-blush/50'
                  }`}
                >
                  <span>{label}</span>
                  {badge && (
                    <span className="rounded-full bg-ff-cereza px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white leading-none">
                      {badge}
                    </span>
                  )}
                </button>
              ))}

              <button
                type="button"
                onClick={() => chooseCategoryAndScroll('ofertas')}
                className={`select-none inline-flex items-center min-h-[44px] px-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                  activeCategoryId === 'ofertas'
                    ? 'text-ff-cereza bg-ff-blush font-semibold px-3'
                    : 'text-ff-cereza hover:bg-ff-blush/60'
                }`}
              >
                Ofertas
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('ubicacion')}
                className="select-none inline-flex items-center min-h-[44px] px-2 rounded-full text-sm font-medium text-ff-text hover:text-ff-vino hover:bg-ff-blush/50 transition-colors whitespace-nowrap"
              >
                Ubicación
              </button>
            </nav>

            {/* Right: Clean Budget / Filter Trigger */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={onJumpToFilters}
                aria-label="Filtrar catálogo por presupuesto"
                title="Filtrar catálogo"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] sm:px-4 rounded-full border border-ff-border bg-ff-surface text-ff-vino text-xs sm:text-sm font-semibold hover:bg-ff-blush/70 transition-colors shadow-sm"
              >
                <SlidersHorizontal className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Filtros</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer rendered outside backdrop-blur header so fixed inset-0 spans full viewport */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden flex">
          <div
            className="fixed inset-0 bg-ff-burdeos/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />

          <div className="relative z-10 flex w-[88vw] max-w-sm flex-col bg-ff-bg h-full shadow-2xl overflow-y-auto overscroll-contain">
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-ff-border bg-ff-surface">
              <div className="flex items-center h-11 overflow-hidden shrink-0">
                <BrandLogo
                  variant="dark"
                  imgClassName="h-[74px] w-auto max-w-none object-contain"
                />
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Cerrar menú"
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 rounded-xl text-ff-vino hover:bg-ff-blush"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Budget Shortcuts in Mobile Drawer */}
            <div className="p-4 border-b border-ff-border bg-ff-surface space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ff-muted">
                Explorar por presupuesto
              </p>
              <div className="flex flex-wrap gap-1.5">
                {BUDGET_PRESETS.filter((p) => p.id !== 'all').map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => chooseBudgetAndScroll(preset.min, preset.max)}
                    className="select-none min-h-[40px] px-3 rounded-full border border-ff-border bg-ff-bg text-xs font-semibold text-ff-vino hover:bg-ff-blush transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Accordions by Menu Group */}
            <div className="flex-1 px-4 py-4 space-y-2">
              <button
                type="button"
                onClick={() => chooseCategoryAndScroll('all')}
                className="select-none w-full flex items-center justify-between min-h-[44px] px-3.5 rounded-xl bg-ff-vino text-ff-bg text-sm font-semibold"
              >
                <span>Todo el catálogo</span>
                <span className="text-xs opacity-85">
                  {productos.length} ramos
                </span>
              </button>

              {MENU_GROUPS.map((group) => {
                const isOpen = openAccordion === group;
                return (
                  <div
                    key={group}
                    className="rounded-2xl border border-ff-border bg-ff-surface overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? null : group)}
                      aria-expanded={isOpen}
                      className="select-none w-full flex items-center justify-between min-h-[48px] px-4 text-left"
                    >
                      <span className="text-xs font-bold uppercase tracking-[0.15em] text-ff-vino">
                        {GRUPOS_MENU_META[group].label}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-ff-muted transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-2 pb-2.5 space-y-1 border-t border-ff-border/60 pt-2">
                        {groupedCategories[group].map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => chooseCategoryAndScroll(cat.id)}
                            className={`select-none w-full flex items-center justify-between min-h-[44px] px-3 rounded-xl text-sm transition-colors ${
                              activeCategoryId === cat.id
                                ? 'bg-ff-blush text-ff-vino font-semibold'
                                : 'text-ff-text hover:bg-ff-bg'
                            }`}
                          >
                            <span>{cat.nombre}</span>
                            <span className="inline-flex items-center gap-1.5">
                              {cat.badge && (
                                <span className="rounded-full bg-ff-cereza px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                                  {cat.badge}
                                </span>
                              )}
                              <span className="text-[10px] font-semibold text-ff-muted bg-ff-bg border border-ff-border rounded px-1.5 py-0.5">
                                {cat.prefijo_codigo}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Direct Section Links */}
              <div className="pt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => chooseCategoryAndScroll('ofertas')}
                  className="select-none min-h-[44px] rounded-xl bg-ff-blush text-ff-cereza text-sm font-semibold px-3"
                >
                  Ofertas
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('extras')}
                  className="select-none min-h-[44px] rounded-xl border border-ff-border bg-ff-surface text-ff-vino text-sm font-semibold px-3"
                >
                  Extras
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('galeria')}
                  className="select-none min-h-[44px] rounded-xl border border-ff-border bg-ff-surface text-ff-vino text-sm font-semibold px-3"
                >
                  Galería
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('ubicacion')}
                  className="select-none min-h-[44px] rounded-xl border border-ff-border bg-ff-surface text-ff-text text-sm font-medium px-3"
                >
                  Ubicación
                </button>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-ff-border bg-ff-surface">
              <p className="text-xs text-ff-muted leading-relaxed">
                {hours.bannerMessage}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
