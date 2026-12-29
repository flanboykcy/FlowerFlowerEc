import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  TIPOS_FLOR,
  type Categoria,
  type Producto,
} from '../types/catalog';
import {
  BUDGET_PRESETS,
  detectMatchingBudgetPreset,
  parseBudgetBound,
  productMatchesBudget,
  type BudgetPreset,
} from '../utils/budget';
import {
  GENEROS_DESAYUNO,
  isDesayunosCategory,
  normalizeDesayunoGenero,
} from '../utils/desayunos';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';
import { ProductCard } from './ProductCard';
import { WhatsAppIcon } from './WhatsAppIcon';

export type SortOption =
  | 'destacados'
  | 'precio_asc'
  | 'precio_desc'
  | 'mas_nuevos';

export const ITEMS_PER_PAGE = 12;

export type PageToken = number | 'ellipsis-left' | 'ellipsis-right';

export function getPaginationTokens(
  currentPage: number,
  totalPages: number
): PageToken[] {
  if (totalPages <= 6) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  if (currentPage <= 3) {
    const end = currentPage === 3 ? 4 : 3;
    const startPages = Array.from({ length: end }, (_, i) => i + 1);
    return [...startPages, 'ellipsis-right', totalPages];
  }

  if (currentPage >= totalPages - 2) {
    const start =
      currentPage === totalPages - 2 ? totalPages - 3 : totalPages - 2;
    const endPages = Array.from(
      { length: totalPages - start + 1 },
      (_, i) => start + i
    );
    return [1, 'ellipsis-left', ...endPages];
  }

  return [
    1,
    'ellipsis-left',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    'ellipsis-right',
    totalPages,
  ];
}

interface CatalogSectionProps {
  categorias: Categoria[];
  productos: Producto[];
  whatsappNumber?: string;
  minBudget: string;
  maxBudget: string;
  onBudgetChange: (min: string, max: string) => void;
  activeCategoryId: string | 'all' | 'ofertas';
  onCategoryChange: (id: string | 'all' | 'ofertas') => void;
  activeFlowerType: string;
  onFlowerTypeChange: (flower: string) => void;
  sortBy: SortOption;
  onSortByChange: (sort: SortOption) => void;
  onSelectProduct: (producto: Producto) => void;
}

export function CatalogSection({
  categorias,
  productos,
  whatsappNumber,
  minBudget,
  maxBudget,
  onBudgetChange,
  activeCategoryId,
  onCategoryChange,
  activeFlowerType,
  onFlowerTypeChange,
  sortBy,
  onSortByChange,
  onSelectProduct,
}: CatalogSectionProps) {
  const catalogSectionRef = useRef<HTMLElement | null>(null);
  const categoryTrackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const activeCategories = useMemo(
    () => categorias.filter((c) => c.activo).sort((a, b) => a.orden - b.orden),
    [categorias]
  );

  const categoryMap = useMemo(() => {
    const m = new Map<string, Categoria>();
    for (const c of categorias) m.set(c.id, c);
    return m;
  }, [categorias]);

  const promoCount = useMemo(
    () => productos.filter((p) => p.es_promo).length,
    [productos]
  );

  const activeCategory = useMemo(
    () =>
      activeCategoryId !== 'all' && activeCategoryId !== 'ofertas'
        ? categoryMap.get(activeCategoryId) ?? null
        : null,
    [activeCategoryId, categoryMap]
  );

  const isDesayunosActive = isDesayunosCategory(activeCategory);

  const handleSelectCategory = (nextId: string | 'all' | 'ofertas') => {
    onCategoryChange(nextId);
    onFlowerTypeChange('Todas');
  };

  const updateCategoryScrollState = useCallback(() => {
    const el = categoryTrackRef.current;
    if (!el) return;
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScrollLeft - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    updateCategoryScrollState();
    const el = categoryTrackRef.current;
    if (!el) return;

    const handleScroll = () => updateCategoryScrollState();
    el.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleScroll);
      resizeObserver.observe(el);
    }

    return () => {
      el.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      resizeObserver?.disconnect();
    };
  }, [activeCategories.length, updateCategoryScrollState]);

  const scrollCategories = (direction: -1 | 1) => {
    const el = categoryTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 230, behavior: 'smooth' });
  };

  const parsedMin = parseBudgetBound(minBudget);
  const parsedMax = parseBudgetBound(maxBudget);
  const activePresetId = detectMatchingBudgetPreset(minBudget, maxBudget);

  const filteredProducts = useMemo(() => {
    const matches = productos.filter((prod) => {
      if (activeCategoryId === 'ofertas') {
        if (!prod.es_promo) return false;
      } else if (activeCategoryId !== 'all') {
        if (prod.categoria_id !== activeCategoryId) return false;
      }

      if (activeFlowerType !== 'Todas') {
        if (isDesayunosActive) {
          const prodGenero = normalizeDesayunoGenero(prod.tipo_flor);
          if (prodGenero !== activeFlowerType) {
            return false;
          }
        } else if (
          prod.tipo_flor.toLowerCase() !== activeFlowerType.toLowerCase()
        ) {
          return false;
        }
      }

      if (!productMatchesBudget(prod, parsedMin, parsedMax)) {
        return false;
      }

      return true;
    });

    const sorted = [...matches];
    if (sortBy === 'precio_asc') {
      sorted.sort((a, b) => a.precio - b.precio);
    } else if (sortBy === 'precio_desc') {
      sorted.sort((a, b) => b.precio - a.precio);
    } else if (sortBy === 'mas_nuevos') {
      sorted.sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return dateB - dateA;
      });
    } else {
      sorted.sort((a, b) => {
        if (a.estado !== b.estado) return a.estado === 'disponible' ? -1 : 1;
        return (a.orden ?? 0) - (b.orden ?? 0);
      });
    }

    return sorted;
  }, [
    productos,
    activeCategoryId,
    activeFlowerType,
    isDesayunosActive,
    parsedMin,
    parsedMax,
    sortBy,
  ]);

  // Reset to page 1 automatically whenever any filter or sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategoryId, activeFlowerType, minBudget, maxBudget, sortBy]);

  const totalItems = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, safePage]);

  const rangeStart = totalItems === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1;
  const rangeEnd = Math.min(safePage * ITEMS_PER_PAGE, totalItems);
  const paginationTokens = useMemo(
    () => getPaginationTokens(safePage, totalPages),
    [safePage, totalPages]
  );

  const handlePageChange = (nextPage: number) => {
    const bounded = Math.max(1, Math.min(totalPages, nextPage));
    if (bounded === safePage) return;
    setCurrentPage(bounded);
    catalogSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const hasActiveFilters =
    parsedMin !== null ||
    parsedMax !== null ||
    activeCategoryId !== 'all' ||
    activeFlowerType !== 'Todas';

  const resetFilters = () => {
    onBudgetChange('', '');
    onCategoryChange('all');
    onFlowerTypeChange('Todas');
    onSortByChange('destacados');
    setCurrentPage(1);
  };

  const handleSelectPreset = (preset: BudgetPreset) => {
    onBudgetChange(preset.min, preset.max);
  };

  const activeCategoryLabel =
    activeCategoryId === 'all'
      ? 'Todos los ramos'
      : activeCategoryId === 'ofertas'
        ? 'Ofertas especiales'
        : categoryMap.get(activeCategoryId)?.nombre ?? 'Catálogo';

  const budgetDescription =
    parsedMin !== null && parsedMax !== null
      ? `entre $${parsedMin} y $${parsedMax}`
      : parsedMax !== null
        ? `hasta $${parsedMax}`
        : parsedMin !== null
          ? `desde $${parsedMin}`
          : '';

  const customOrderWhatsApp = buildGeneralWhatsAppUrl(
    budgetDescription
      ? isDesayunosActive
        ? `¡Hola Flower Flower! 🌹 Busco un desayuno personalizado con un presupuesto ${budgetDescription}. ¿Qué opciones me recomiendan?`
        : `¡Hola Flower Flower! 🌹 Busco un arreglo floral con un presupuesto ${budgetDescription}. ¿Qué opciones me recomiendan?`
      : isDesayunosActive
        ? '¡Hola Flower Flower! 🌹 Quisiera consultar por un desayuno personalizado.'
        : '¡Hola Flower Flower! 🌹 Quisiera consultar por un arreglo personalizado.',
    whatsappNumber
  );

  const countLabel = isDesayunosActive
    ? filteredProducts.length === 1
      ? 'desayuno'
      : 'desayunos'
    : filteredProducts.length === 1
      ? 'arreglo floral'
      : 'arreglos florales';

  return (
    <section
      id="catalogo"
      ref={catalogSectionRef}
      className="bg-ff-bg py-14 sm:py-20 scroll-mt-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-ff-vino">
              Catálogo Visual 24/7
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-medium text-ff-text mt-2 leading-tight">
              {activeCategoryLabel}
            </h2>
          </div>
          <p className="text-sm text-ff-muted">
            {totalItems === 0 ? (
              <>
                Mostrando <span className="font-bold text-ff-vino">0</span>{' '}
                {countLabel}
              </>
            ) : totalItems === 1 ? (
              <>
                Mostrando <span className="font-bold text-ff-vino">1</span>{' '}
                {countLabel}
              </>
            ) : (
              <>
                Mostrando{' '}
                <span className="font-bold text-ff-vino">
                  {rangeStart}–{rangeEnd}
                </span>{' '}
                de <span className="font-bold text-ff-vino">{totalItems}</span>{' '}
                {countLabel}
              </>
            )}
          </p>
        </div>

        {/* Clean Editorial Filter Toolbar */}
        <div className="rounded-3xl bg-ff-surface border border-ff-border p-4 sm:p-5 shadow-ff-soft space-y-4 mb-8 sm:mb-10">
          {/* Row 1: Budget / Price Filter + Unclipped Sort Selector */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
            {/* Budget presets + compact Min/Max inputs */}
            <div className="flex flex-col lg:flex-row lg:items-center gap-3 flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] text-ff-muted mr-1 select-none">
                  <DollarSign className="w-3.5 h-3.5 text-ff-vino" />
                  Presupuesto:
                </span>

                {BUDGET_PRESETS.map((preset) => {
                  const isActive = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`select-none min-h-[44px] px-3.5 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-ff-vino text-ff-bg font-semibold shadow-sm'
                          : 'bg-ff-bg text-ff-text hover:bg-ff-blush hover:text-ff-vino border border-ff-border'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Compact Min $ / Max $ Inputs */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="relative w-[108px]">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-ff-muted">
                    $
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="1"
                    value={minBudget}
                    onChange={(e) => onBudgetChange(e.target.value, maxBudget)}
                    placeholder="Min"
                    aria-label="Presupuesto mínimo en dólares"
                    className="w-full min-h-[44px] pl-7 pr-2.5 rounded-xl border border-ff-border bg-ff-bg/70 text-sm text-ff-text placeholder:text-ff-muted/75 focus:outline-none focus:border-ff-vino focus:bg-ff-surface transition-colors"
                  />
                </div>
                <span className="text-xs font-semibold text-ff-muted select-none">
                  –
                </span>
                <div className="relative w-[108px]">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-ff-muted">
                    $
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="1"
                    value={maxBudget}
                    onChange={(e) => onBudgetChange(minBudget, e.target.value)}
                    placeholder="Max"
                    aria-label="Presupuesto máximo en dólares"
                    className="w-full min-h-[44px] pl-7 pr-2.5 rounded-xl border border-ff-border bg-ff-bg/70 text-sm text-ff-text placeholder:text-ff-muted/75 focus:outline-none focus:border-ff-vino focus:bg-ff-surface transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Right: Unclipped Sort Select + Clear Filters */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative flex-1 sm:flex-initial">
                <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ff-muted" />
                <select
                  aria-label="Ordenar arreglos"
                  value={sortBy}
                  onChange={(e) => onSortByChange(e.target.value as SortOption)}
                  className="appearance-none w-full sm:w-auto min-w-[235px] min-h-[46px] pl-10 pr-10 rounded-2xl border border-ff-border bg-ff-bg/70 text-sm font-medium text-ff-text whitespace-nowrap focus:outline-none focus:border-ff-vino focus:bg-ff-surface cursor-pointer"
                >
                  <option value="destacados">Ordenar: Destacados</option>
                  <option value="precio_asc">Precio: menor a mayor</option>
                  <option value="precio_desc">Precio: mayor a menor</option>
                  <option value="mas_nuevos">Más nuevos</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ff-muted" />
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="select-none inline-flex items-center justify-center gap-1.5 min-h-[46px] px-4 rounded-2xl border border-ff-border bg-ff-blush/70 text-xs sm:text-sm font-semibold text-ff-vino hover:bg-ff-vino hover:text-ff-bg transition-colors shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Limpiar</span>
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Categories — Wrapped completely on Desktop (lg+), Navigable Carousel + Styled Scrollbar on Mobile/Tablet (< lg) */}
          <div className="relative pt-3 border-t border-ff-border/70">
            <div className="relative flex items-center gap-1.5">
              {/* Left Scroll Arrow (< lg when scrollable) */}
              {canScrollLeft && (
                <button
                  type="button"
                  onClick={() => scrollCategories(-1)}
                  aria-label="Desplazar categorías a la izquierda"
                  className="lg:hidden select-none shrink-0 inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border border-ff-border bg-ff-surface text-ff-vino shadow-sm hover:bg-ff-blush transition-colors z-10"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}

              <div
                ref={categoryTrackRef}
                className="flex flex-nowrap lg:flex-wrap items-center gap-2 overflow-x-auto lg:overflow-visible ff-scrollbar ff-touch-scroll-x touch-pan-x touch-pan-y pb-2.5 lg:pb-0 flex-1 min-w-0"
              >
                <button
                  type="button"
                  onClick={() => handleSelectCategory('all')}
                  className={`select-none shrink-0 min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    activeCategoryId === 'all'
                      ? 'bg-ff-vino text-ff-bg shadow-sm'
                      : 'bg-ff-bg text-ff-text hover:bg-ff-blush hover:text-ff-vino border border-ff-border'
                  }`}
                >
                  Todas ({productos.length})
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectCategory('ofertas')}
                  className={`select-none shrink-0 inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    activeCategoryId === 'ofertas'
                      ? 'bg-ff-cereza text-white shadow-sm'
                      : 'bg-ff-blush text-ff-cereza hover:bg-ff-cereza hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Ofertas ({promoCount})
                </button>

                {activeCategories.map((cat) => {
                  const isSelected = activeCategoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`select-none shrink-0 inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'bg-ff-vino text-ff-bg font-semibold shadow-sm'
                          : 'bg-ff-bg text-ff-text hover:bg-ff-blush hover:text-ff-vino border border-ff-border'
                      }`}
                    >
                      <span>{cat.nombre}</span>
                      {cat.badge && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider leading-none ${
                            isSelected
                              ? 'bg-ff-coral text-ff-burdeos'
                              : 'bg-ff-cereza text-white'
                          }`}
                        >
                          {cat.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Right Scroll Arrow (< lg when scrollable) */}
              {canScrollRight && (
                <button
                  type="button"
                  onClick={() => scrollCategories(1)}
                  aria-label="Desplazar categorías a la derecha"
                  className="lg:hidden select-none shrink-0 inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border border-ff-border bg-ff-surface text-ff-vino shadow-sm hover:bg-ff-blush transition-colors z-10"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Row 3: Dynamic Subfilter — Gender ("PARA:") for Desayunos Personalizados, Flower ("FLOR:") otherwise */}
          <div className="pt-3 border-t border-ff-border/70 flex items-center gap-2 overflow-x-auto lg:flex-wrap lg:overflow-visible ff-scrollbar ff-touch-scroll-x touch-pan-x touch-pan-y pb-2 lg:pb-0">
            <span className="select-none inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ff-muted shrink-0 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-ff-vino" />
              {isDesayunosActive ? 'Para:' : 'Flor:'}
            </span>

            {isDesayunosActive ? (
              <>
                <button
                  type="button"
                  onClick={() => onFlowerTypeChange('Todas')}
                  className={`select-none shrink-0 min-h-[44px] px-4 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    activeFlowerType === 'Todas'
                      ? 'bg-ff-burdeos text-ff-bg font-semibold'
                      : 'bg-transparent text-ff-muted hover:bg-ff-blush/60 hover:text-ff-vino border border-ff-border/80'
                  }`}
                >
                  Todos
                </button>
                {GENEROS_DESAYUNO.map((genero) => {
                  const isSelected = activeFlowerType === genero;
                  return (
                    <button
                      key={genero}
                      type="button"
                      onClick={() => onFlowerTypeChange(genero)}
                      className={`select-none shrink-0 min-h-[44px] px-4 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'bg-ff-burdeos text-ff-bg font-semibold'
                          : 'bg-transparent text-ff-muted hover:bg-ff-blush/60 hover:text-ff-vino border border-ff-border/80'
                      }`}
                    >
                      {genero}
                    </button>
                  );
                })}
              </>
            ) : (
              (['Todas', ...TIPOS_FLOR] as const).map((flor) => {
                const isSelected = activeFlowerType === flor;
                return (
                  <button
                    key={flor}
                    type="button"
                    onClick={() => onFlowerTypeChange(flor)}
                    className={`select-none shrink-0 min-h-[44px] px-4 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-ff-burdeos text-ff-bg font-semibold'
                        : 'bg-transparent text-ff-muted hover:bg-ff-blush/60 hover:text-ff-vino border border-ff-border/80'
                    }`}
                  >
                    {flor}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Product Grid — Equal-Height Rows (12 items per page) */}
        {paginatedProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-7 items-stretch">
              {paginatedProducts.map((prod) => (
                <ProductCard
                  key={prod.id}
                  producto={prod}
                  categoria={categoryMap.get(prod.categoria_id ?? '') ?? null}
                  whatsappNumber={whatsappNumber}
                  onSelect={onSelectProduct}
                />
              ))}
            </div>

            {/* Editorial Numbered Pagination (hidden automatically when totalPages <= 1) */}
            {totalPages > 1 && (
              <nav
                aria-label="Paginación del catálogo"
                className="mt-10 sm:mt-12 flex justify-center"
              >
                <div className="inline-flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePageChange(safePage - 1)}
                    disabled={safePage <= 1}
                    aria-label="Página anterior"
                    className={`select-none inline-flex items-center justify-center w-10 h-10 rounded-xl border border-ff-border bg-ff-surface text-ff-text transition-colors ${
                      safePage <= 1
                        ? 'opacity-35 pointer-events-none'
                        : 'hover:bg-[#7A0F18]/10 hover:text-[#7A0F18] hover:border-[#7A0F18]/30'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {paginationTokens.map((token) => {
                    if (typeof token !== 'number') {
                      return (
                        <span
                          key={token}
                          aria-hidden="true"
                          className="select-none inline-flex items-center justify-center w-6 sm:w-8 h-10 text-sm font-medium text-ff-muted"
                        >
                          …
                        </span>
                      );
                    }

                    const isCurrent = token === safePage;
                    return (
                      <button
                        key={token}
                        type="button"
                        onClick={() => handlePageChange(token)}
                        aria-label={`Ir a la página ${token}`}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`select-none inline-flex items-center justify-center w-10 h-10 rounded-xl text-sm transition-colors ${
                          isCurrent
                            ? 'bg-[#7A0F18] text-[#FFF8F3] font-semibold shadow-sm'
                            : 'bg-transparent text-ff-text font-medium hover:bg-[#7A0F18]/10 hover:text-[#7A0F18]'
                        }`}
                      >
                        {token}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => handlePageChange(safePage + 1)}
                    disabled={safePage >= totalPages}
                    aria-label="Página siguiente"
                    className={`select-none inline-flex items-center justify-center w-10 h-10 rounded-xl border border-ff-border bg-ff-surface text-ff-text transition-colors ${
                      safePage >= totalPages
                        ? 'opacity-35 pointer-events-none'
                        : 'hover:bg-[#7A0F18]/10 hover:text-[#7A0F18] hover:border-[#7A0F18]/30'
                    }`}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </nav>
            )}
          </>
        ) : (
          <div className="rounded-3xl bg-ff-surface border border-ff-border p-10 sm:p-14 text-center max-w-2xl mx-auto shadow-ff-soft">
            <p className="font-serif text-2xl font-medium text-ff-text">
              {isDesayunosActive
                ? 'No encontramos desayunos con esos filtros'
                : 'No encontramos arreglos en ese rango de presupuesto'}
            </p>
            <p className="text-sm text-ff-muted mt-2 max-w-md mx-auto">
              {isDesayunosActive
                ? 'Ajusta el filtro o presupuesto, limpia los filtros para ver todo el catálogo o escríbenos para armar un desayuno personalizado a tu medida.'
                : 'Ajusta tu presupuesto o categoría, limpia los filtros para ver todo el catálogo o escríbenos para crear un ramo a la medida de tu presupuesto.'}
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-full bg-ff-vino text-ff-bg text-sm font-semibold hover:bg-ff-burdeos transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Ver todo el catálogo
              </button>
              <a
                href={customOrderWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-full bg-ff-whatsapp text-white text-sm font-semibold hover:brightness-110 transition-all"
              >
                <WhatsAppIcon className="w-4 h-4" />
                Consultar por WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
