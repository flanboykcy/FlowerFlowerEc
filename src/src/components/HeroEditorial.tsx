import { ArrowDownRight, MapPin, Sparkles, Truck } from 'lucide-react';
import type { Producto, SitioConfig } from '../types/catalog';
import { formatProductPriceRange } from '../utils/format';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

interface HeroEditorialProps {
  config: SitioConfig;
  spotlightProduct: Producto | null;
  onExploreCatalog: () => void;
  onOpenSpotlight: (producto: Producto) => void;
}

/**
 * Splits a headline cleanly so the last 2-3 words get Moonwake Meadow editorial italic emphasis.
 */
function renderEditorialHeadline(title: string) {
  const words = title.trim().split(/\s+/);
  if (words.length <= 2) {
    return <span className="italic font-normal">{title}</span>;
  }
  const splitIndex = Math.max(1, words.length - 2);
  const firstPart = words.slice(0, splitIndex).join(' ');
  const italicPart = words.slice(splitIndex).join(' ');
  return (
    <>
      {firstPart}{' '}
      <span className="italic font-normal text-ff-blush">{italicPart}</span>
    </>
  );
}

export function HeroEditorial({
  config,
  spotlightProduct,
  onExploreCatalog,
  onOpenSpotlight,
}: HeroEditorialProps) {
  const whatsappUrl = buildGeneralWhatsAppUrl(
    '¡Hola Flower Flower! 🌹 Quisiera asesoría para elegir un arreglo floral.',
    config.whatsapp_numero
  );

  return (
    <section
      id="inicio"
      className="relative overflow-x-clip editorial-burdeos-bg text-ff-bg"
    >
      {/* Subtle decorative editorial borders */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ff-coral/40 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-ff-coral/40 bg-white/5 px-4 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-ff-blush">
              <Sparkles className="w-3.5 h-3.5 text-ff-coral" />
              <span>La Libertad · Ecuador · Distribuidor Floral</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.85rem] xl:text-[4.35rem] font-medium leading-[1.06] tracking-tight text-ff-bg">
              {renderEditorialHeadline(config.hero_titulo)}
            </h1>

            <p className="max-w-xl mx-auto lg:mx-0 text-base sm:text-lg text-ff-bg/85 leading-relaxed font-normal">
              {config.hero_subtitulo}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3.5 pt-1">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-7 rounded-full bg-ff-bg text-ff-burdeos text-sm sm:text-base font-semibold shadow-lg hover:bg-ff-blush transition-all"
              >
                <span>Explorar catálogo</span>
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 min-h-[50px] px-7 rounded-full bg-ff-whatsapp text-white text-sm sm:text-base font-semibold shadow-lg hover:brightness-110 transition-all"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>Pedir por WhatsApp</span>
              </a>
            </div>

            {/* Understated service strip */}
            <div className="pt-4 sm:pt-6 border-t border-white/15 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-xs sm:text-sm text-ff-blush/90">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-ff-coral shrink-0" />
                Retiro frente a la UPSE
              </span>
              <span className="inline-flex items-center gap-2">
                <Truck className="w-4 h-4 text-ff-coral shrink-0" />
                Entregas a domicilio
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-ff-coral" />
                Catálogo online 24/7 con código por ramo
              </span>
            </div>
          </div>

          {/* Right Protagonist Arch Photography Column */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end pb-6 lg:pb-0">
            <div className="relative w-full max-w-[340px] sm:max-w-[390px] lg:max-w-[430px]">
              {/* Outer offset editorial arch hairline */}
              <div
                aria-hidden="true"
                className="arch-frame absolute -inset-3 translate-x-2.5 translate-y-2.5 border border-ff-coral/40 pointer-events-none hidden sm:block"
              />

              {/* Main Arch Frame Image */}
              <div className="arch-frame relative overflow-hidden aspect-[4/5] bg-ff-vino border border-white/15 shadow-2xl">
                <img
                  src={config.hero_imagen_url || '/demo/hero-floral.jpg'}
                  alt="Arreglo floral editorial de Florería Flower Flower"
                  className="h-full w-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ff-burdeos/45 via-transparent to-transparent" />
              </div>

              {/* Floating Editorial Accent Card */}
              {spotlightProduct && (
                <button
                  type="button"
                  onClick={() => onOpenSpotlight(spotlightProduct)}
                  className="group absolute -bottom-5 left-3 right-3 sm:right-auto sm:-left-8 sm:w-64 rounded-2xl bg-ff-bg text-ff-text p-3.5 shadow-xl border border-ff-border text-left flex items-center gap-3.5 hover:-translate-y-0.5 transition-transform"
                >
                  <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-ff-blush">
                    <img
                      src={spotlightProduct.imagen_url || '/demo/cum-001.jpg'}
                      alt={spotlightProduct.titulo}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-ff-vino px-2 py-0.5 text-[10px] font-bold tracking-wider text-ff-bg">
                        {spotlightProduct.codigo}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-ff-cereza">
                        Destacado
                      </span>
                    </div>
                    <p className="font-serif text-sm font-semibold text-ff-text truncate mt-1">
                      {spotlightProduct.titulo}
                    </p>
                    <p className="text-xs font-semibold text-ff-vino mt-0.5">
                      {formatProductPriceRange(spotlightProduct)}
                    </p>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
