import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Categoria, Producto } from '../types/catalog';

interface CategoryShowcaseProps {
  categorias: Categoria[];
  productos: Producto[];
  activeCategoryId: string | 'all' | 'ofertas';
  onSelectCategory: (categoryId: string) => void;
}

export function CategoryShowcase({
  categorias,
  productos,
  activeCategoryId,
  onSelectCategory,
}: CategoryShowcaseProps) {
  const activeCategories = useMemo(
    () => categorias.filter((c) => c.activo).sort((a, b) => a.orden - b.orden),
    [categorias]
  );

  const countByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const prod of productos) {
      if (prod.categoria_id && prod.estado === 'disponible') {
        counts.set(prod.categoria_id, (counts.get(prod.categoria_id) ?? 0) + 1);
      }
    }
    return counts;
  }, [productos]);

  const handleSelect = (id: string) => {
    onSelectCategory(id);
    document.getElementById('catalogo')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <section
      id="categorias"
      className="bg-ff-bg py-14 sm:py-20 border-b border-ff-border"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-ff-vino">
              Colecciones Comerciales
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-ff-text mt-2 leading-tight">
              Explora por <span className="italic text-ff-vino">ocasión y estilo</span>
            </h2>
          </div>
          <p className="text-sm text-ff-muted max-w-md">
            Cada colección cuenta con un código identificador único para que pidas tu ramo en segundos por WhatsApp.
          </p>
        </div>

        {/* Mobile Horizontal Swipe Carousel -> Desktop Visual Grid */}
        <div className="flex md:grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-3 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0">
          {activeCategories.map((cat) => {
            const count = countByCategory.get(cat.id) ?? 0;
            const isActive = activeCategoryId === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelect(cat.id)}
                className={`group relative snap-start shrink-0 w-[168px] sm:w-[190px] md:w-auto text-left focus:outline-none`}
              >
                <div
                  className={`arch-frame-subtle relative aspect-[4/5] w-full overflow-hidden bg-ff-blush transition-all duration-300 ${
                    isActive
                      ? 'ring-2 ring-ff-vino ring-offset-2 ring-offset-ff-bg shadow-ff-hover'
                      : 'border border-ff-border shadow-ff-card group-hover:shadow-ff-hover'
                  }`}
                >
                  <img
                    src={cat.imagen_portada_url || '/demo/cum-001.jpg'}
                    alt={cat.nombre}
                    loading="lazy"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ff-burdeos/90 via-ff-burdeos/20 to-transparent" />

                  {/* Prefix + Optional Badge */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-1">
                    <span className="rounded-full bg-ff-burdeos/85 backdrop-blur-sm px-2 py-0.5 text-[10px] font-bold tracking-wider text-ff-bg border border-white/15">
                      {cat.prefijo_codigo}
                    </span>
                    {cat.badge && (
                      <span className="rounded-full bg-ff-cereza px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        {cat.badge}
                      </span>
                    )}
                  </div>

                  {/* Category Name & Available Count */}
                  <div className="absolute bottom-0 inset-x-0 p-3.5 text-ff-bg">
                    <h3 className="font-serif text-base sm:text-lg font-medium leading-snug">
                      {cat.nombre}
                    </h3>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-ff-blush/90">
                      <span>
                        {count === 1 ? '1 diseño' : `${count} diseños`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-80 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
