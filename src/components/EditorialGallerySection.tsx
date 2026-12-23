import { useMemo } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import type { Categoria, Producto } from '../types/catalog';
import { formatProductPriceRange } from '../utils/format';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

interface EditorialGallerySectionProps {
  productos: Producto[];
  categorias: Categoria[];
  whatsappNumber?: string;
  onSelectProduct: (producto: Producto) => void;
}

export function EditorialGallerySection({
  productos,
  categorias,
  whatsappNumber,
  onSelectProduct,
}: EditorialGallerySectionProps) {
  const decoCategoryId = useMemo(
    () => categorias.find((c) => c.slug === 'decoracion')?.id ?? null,
    [categorias]
  );

  const categoryMap = useMemo(() => {
    const m = new Map<string, Categoria>();
    for (const c of categorias) m.set(c.id, c);
    return m;
  }, [categorias]);

  const editorialItems = useMemo(() => {
    const list = productos.filter(
      (p) =>
        p.en_galeria_editorial ||
        (decoCategoryId !== null && p.categoria_id === decoCategoryId)
    );
    return list.slice(0, 6);
  }, [productos, decoCategoryId]);

  if (editorialItems.length === 0) return null;

  const whatsappDecoUrl = buildGeneralWhatsAppUrl(
    '¡Hola Flower Flower! 🌹 Me encantaría consultar sobre arreglos personalizados o decoración floral para un evento.',
    whatsappNumber
  );

  return (
    <section
      id="galeria"
      className="editorial-wine-bg text-ff-bg py-16 sm:py-24 scroll-mt-16 overflow-x-clip"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Editorial Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12 sm:mb-16">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-ff-coral">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Lookbook Editorial · Galería & Decoración</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium leading-[1.08] text-ff-bg">
              Arreglos de autor &{' '}
              <span className="italic font-normal text-ff-blush">
                decoración floral
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5 space-y-5 lg:pb-1">
            <p className="text-sm sm:text-base text-ff-bg/85 leading-relaxed">
              Creamos diseños personalizados para celebraciones íntimas, cenas privadas y eventos en La Libertad y Santa Elena. Toca cualquier fotografía para ver su código o cotizar tu propia paleta floral.
            </p>
            <a
              href={whatsappDecoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 min-h-[46px] px-6 rounded-full bg-ff-bg text-ff-burdeos text-sm font-semibold hover:bg-ff-blush transition-colors shadow-lg"
            >
              <WhatsAppIcon className="w-4 h-4 text-ff-whatsapp" />
              <span>Cotizar decoración o diseño a medida</span>
            </a>
          </div>
        </div>

        {/* Asymmetric Editorial Masonry / Lookbook Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
          {editorialItems.map((prod, idx) => {
            const cat = categoryMap.get(prod.categoria_id ?? '');
            const isArch = idx % 2 === 0;
            const staggerOffset =
              idx === 1 ? 'lg:mt-10' : idx === 4 ? 'lg:-mt-6' : '';

            return (
              <button
                key={prod.id}
                type="button"
                onClick={() => onSelectProduct(prod)}
                className={`group relative w-full text-left focus:outline-none ${staggerOffset}`}
              >
                <div
                  className={`relative overflow-hidden bg-ff-burdeos border border-white/15 shadow-2xl ${
                    isArch ? 'arch-frame aspect-[4/5]' : 'rounded-2xl aspect-[3/4]'
                  }`}
                >
                  <img
                    src={prod.imagen_url || '/demo/dec-001.jpg'}
                    alt={`${prod.titulo} (${prod.codigo})`}
                    loading="lazy"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ff-burdeos/90 via-ff-burdeos/15 to-transparent" />

                  {/* Code pill */}
                  <span
                    className={`absolute ${
                      isArch ? 'top-6 left-1/2 -translate-x-1/2' : 'top-4 left-4'
                    } rounded-full bg-ff-burdeos/85 backdrop-blur-sm px-3 py-1 text-[11px] font-bold tracking-wider text-ff-bg border border-white/20`}
                  >
                    {prod.codigo}
                  </span>

                  {/* Editorial caption overlay */}
                  <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ff-coral">
                      {cat?.nombre ?? 'Editorial'}
                    </p>
                    <h3 className="font-serif text-xl sm:text-2xl font-medium text-ff-bg mt-1 leading-snug">
                      {prod.titulo}
                    </h3>
                    <div className="mt-2.5 flex items-center justify-between text-xs sm:text-sm text-ff-blush">
                      <span className="font-semibold">
                        {formatProductPriceRange(prod)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium group-hover:translate-x-0.5 transition-transform">
                        Ver ramo <ArrowUpRight className="w-4 h-4" />
                      </span>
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
