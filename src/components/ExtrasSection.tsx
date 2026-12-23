import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Candy,
  ChevronLeft,
  ChevronRight,
  Flower2,
  Gift,
  Heart,
  LayoutGrid,
  Mail,
  PartyPopper,
  Sparkles,
  Wine,
  type LucideIcon,
} from 'lucide-react';
import type { Extra } from '../types/catalog';
import { formatPrice } from '../utils/format';

interface ExtrasSectionProps {
  extras: Extra[];
}

export function getExtraCategoryIcon(category: string): LucideIcon {
  const key = category
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (key === 'todos') return LayoutGrid;
  if (key.includes('choc') || key.includes('dulce') || key.includes('ferrero')) {
    return Candy;
  }
  if (key.includes('globo') || key.includes('fiesta')) return PartyPopper;
  if (key.includes('peluche') || key.includes('oso')) return Heart;
  if (key.includes('flor') || key.includes('gypso') || key.includes('detalle')) {
    return Flower2;
  }
  if (key.includes('vino') || key.includes('licor') || key.includes('bebida')) {
    return Wine;
  }
  if (key.includes('tarjeta') || key.includes('carta') || key.includes('nota')) {
    return Mail;
  }
  if (key.includes('premium') || key.includes('especial')) return Sparkles;
  return Gift;
}

export function ExtrasSection({ extras }: ExtrasSectionProps) {
  const activeExtras = useMemo(
    () =>
      extras
        .filter((e) => e.activo)
        .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)),
    [extras]
  );

  const [activeCategory, setActiveCategory] = useState<string>('Todos');
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of activeExtras) {
      const cat = item.categoria.trim();
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    }
    return ['Todos', ...list];
  }, [activeExtras]);

  // Reset tab if previously selected category no longer exists
  useEffect(() => {
    if (!categories.includes(activeCategory)) {
      setActiveCategory('Todos');
    }
  }, [categories, activeCategory]);

  const visibleExtras = useMemo(() => {
    if (activeCategory === 'Todos') return activeExtras;
    return activeExtras.filter((e) => e.categoria === activeCategory);
  }, [activeExtras, activeCategory]);

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 6);
    setCanNext(maxScroll - el.scrollLeft > 6);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: 0, behavior: 'smooth' });
    updateScrollButtons();
  }, [activeCategory, visibleExtras.length, updateScrollButtons]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    updateScrollButtons();
    const onScroll = () => updateScrollButtons();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(onScroll);
      observer.observe(el);
    }

    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      observer?.disconnect();
    };
  }, [visibleExtras.length, updateScrollButtons]);

  // Auto-hide section completely when no active extras exist
  if (activeExtras.length === 0) return null;

  const scrollTrack = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <section
      id="extras"
      className="bg-ff-surface border-t border-ff-border py-14 sm:py-20 scroll-mt-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean Showcase Header: EXTRAS (wine underline) + Category Tabs + Desktop Arrows */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-4 border-b border-ff-border mb-8">
          <div className="flex flex-col sm:flex-row sm:items-end gap-5 sm:gap-8 min-w-0 flex-1">
            <div className="shrink-0">
              <h2 className="inline-block font-serif text-2xl sm:text-3xl font-semibold tracking-[0.08em] uppercase text-ff-text border-b-2 border-ff-vino pb-2 -mb-[17px]">
                EXTRAS
              </h2>
            </div>

            {/* Horizontal Filterable Category Tabs */}
            <div
              role="tablist"
              aria-label="Categorías de extras"
              className="flex items-center gap-4 sm:gap-6 overflow-x-auto ff-touch-scroll-x touch-pan-x touch-pan-y no-scrollbar pt-2 sm:pt-0 -mb-[17px]"
            >
              {categories.map((cat) => {
                const Icon = getExtraCategoryIcon(cat);
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat)}
                    className={`select-none shrink-0 inline-flex items-center gap-1.5 min-h-[44px] pb-2 text-xs sm:text-sm whitespace-nowrap transition-colors border-b-2 ${
                      isActive
                        ? 'border-ff-vino text-ff-vino font-semibold'
                        : 'border-transparent text-ff-muted hover:text-ff-vino'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desktop Carousel Arrows */}
          <div className="hidden lg:flex items-center gap-2 shrink-0 pb-1">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              disabled={!canPrev}
              aria-label="Ver extras anteriores"
              className="select-none inline-flex items-center justify-center h-10 w-10 rounded-full border border-ff-border bg-ff-bg text-ff-vino hover:bg-ff-vino hover:text-ff-bg disabled:opacity-35 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              disabled={!canNext}
              aria-label="Ver más extras"
              className="select-none inline-flex items-center justify-center h-10 w-10 rounded-full border border-ff-border bg-ff-bg text-ff-vino hover:bg-ff-vino hover:text-ff-bg disabled:opacity-35 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Subtitle Hint */}
        <p className="text-xs sm:text-sm text-ff-muted mb-6">
          Complementa cualquier arreglo floral: puedes añadir estos detalles directamente dentro de la ficha de tu ramo favorito.
        </p>

        {/* Horizontal Carousel — Smooth Touch Swipe on Mobile, 4 Columns on Desktop */}
        <div
          ref={trackRef}
          className="flex overflow-x-auto touch-pan-x touch-pan-y ff-touch-scroll-x ff-scrollbar snap-x snap-mandatory gap-4 sm:gap-5 pb-3"
        >
          {visibleExtras.map((extra) => {
            const PlaceholderIcon = getExtraCategoryIcon(extra.categoria);
            return (
              <article
                key={extra.id}
                className="group snap-start shrink-0 w-[215px] sm:w-[240px] lg:w-[calc((100%-60px)/4)] flex flex-col rounded-2xl bg-ff-bg/55 border border-ff-border p-3.5 sm:p-4 shadow-ff-card hover:shadow-ff-hover transition-all duration-300"
              >
                {/* Square Photo / Cream Category Placeholder */}
                <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-[#FAF1EA] border border-ff-border/70 flex items-center justify-center">
                  {extra.imagen_url ? (
                    <img
                      src={extra.imagen_url}
                      alt={extra.nombre}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2.5 p-5 text-center select-none">
                      <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-ff-blush/90 border border-ff-coral/30 text-ff-vino shadow-sm group-hover:scale-105 transition-transform duration-300">
                        <PlaceholderIcon className="w-7 h-7 stroke-[1.6]" />
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ff-muted">
                        {extra.categoria}
                      </span>
                    </div>
                  )}
                </div>

                {/* Extra Info */}
                <div className="pt-3.5 flex-1 flex flex-col">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ff-muted line-clamp-1">
                    {extra.categoria}
                  </p>
                  <h3 className="font-serif text-base sm:text-[1.08rem] font-medium text-ff-text leading-snug line-clamp-2 min-h-[2.75rem] mt-1">
                    {extra.nombre}
                  </h3>

                  {extra.descripcion && (
                    <p className="text-xs text-ff-muted/90 leading-relaxed line-clamp-2 mt-1">
                      {extra.descripcion}
                    </p>
                  )}

                  <div className="mt-auto pt-3 border-t border-ff-border/70 flex items-baseline justify-between gap-2">
                    <span className="text-base sm:text-lg font-bold text-ff-vino">
                      {formatPrice(extra.precio)}{' '}
                      <span className="text-xs font-semibold text-ff-muted">
                        {extra.unidad}
                      </span>
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
