import { useMemo } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { Categoria, Producto } from '../types/catalog';
import { ProductCard } from './ProductCard';

interface PromoSectionProps {
  productos: Producto[];
  categorias: Categoria[];
  whatsappNumber?: string;
  onSelectProduct: (producto: Producto) => void;
  onViewAllOffers: () => void;
}

export function PromoSection({
  productos,
  categorias,
  whatsappNumber,
  onSelectProduct,
  onViewAllOffers,
}: PromoSectionProps) {
  const promoProducts = useMemo(
    () =>
      productos
        .filter((p) => p.es_promo)
        .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
        .slice(0, 4),
    [productos]
  );

  const categoryMap = useMemo(() => {
    const m = new Map<string, Categoria>();
    for (const c of categorias) m.set(c.id, c);
    return m;
  }, [categorias]);

  if (promoProducts.length === 0) return null;

  return (
    <section
      id="ofertas"
      className="bg-ff-blush border-y border-ff-border py-14 sm:py-20 scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-ff-cereza px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ofertas & Destacados</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-ff-text mt-3 leading-tight">
              Precios especiales de{' '}
              <span className="italic text-ff-vino">temporada</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onViewAllOffers}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full border border-ff-vino/25 bg-ff-surface text-sm font-semibold text-ff-vino hover:bg-ff-vino hover:text-ff-bg transition-colors self-start sm:self-auto"
          >
            <span>Filtrar ofertas en catálogo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {promoProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              producto={prod}
              categoria={categoryMap.get(prod.categoria_id ?? '') ?? null}
              whatsappNumber={whatsappNumber}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
