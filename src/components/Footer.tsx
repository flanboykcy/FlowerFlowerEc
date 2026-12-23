import { Link } from 'react-router-dom';
import { Clock, Instagram, Lock, MapPin } from 'lucide-react';
import type { Categoria, SitioConfig } from '../types/catalog';
import { STORE_SCHEDULE_DISPLAY } from '../utils/hours';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';
import { BrandLogo } from './BrandLogo';
import { WhatsAppIcon } from './WhatsAppIcon';

interface FooterProps {
  categorias: Categoria[];
  config: SitioConfig;
  onSelectCategory: (categoryId: string | 'all' | 'ofertas') => void;
}

export function Footer({
  categorias,
  config,
  onSelectCategory,
}: FooterProps) {
  const activeCategories = categorias
    .filter((c) => c.activo)
    .sort((a, b) => a.orden - b.orden)
    .slice(0, 8);

  const instagramHandle = (config.instagram_handle || 'flowerflower.ec').replace(
    /^@/,
    ''
  );
  const instagramUrl = `https://www.instagram.com/${instagramHandle}/`;
  const whatsappUrl = buildGeneralWhatsAppUrl(
    '¡Hola Flower Flower! 🌹 Quisiera consultar sobre un arreglo floral.',
    config.whatsapp_numero
  );

  const handleChoose = (id: string | 'all' | 'ofertas') => {
    onSelectCategory(id);
    document.getElementById('catalogo')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <footer className="bg-ff-burdeos text-ff-bg border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex justify-center">
              <BrandLogo
                variant="light"
                size="lg"
                imgClassName="h-24 md:h-28 w-auto max-w-none object-contain"
              />
            </div>
            <p className="text-sm text-ff-bg/75 leading-relaxed max-w-xs">
              Distribuidor Floral en La Libertad, Ecuador. Ramos frescos, box flowers y decoración editorial con pedidos directos por código vía WhatsApp.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-full bg-ff-whatsapp text-white text-xs font-semibold hover:brightness-110 transition-all"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>0981923212</span>
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-full border border-white/20 bg-white/5 text-ff-bg text-xs font-semibold hover:bg-white/15 transition-colors"
              >
                <Instagram className="w-4 h-4" />
                <span>@{instagramHandle}</span>
              </a>
            </div>
          </div>

          {/* Quick Category Links */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-ff-coral">
              Categorías
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-ff-bg/80">
              {activeCategories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => handleChoose(cat.id)}
                    className="hover:text-ff-coral transition-colors text-left"
                  >
                    {cat.nombre}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => handleChoose('ofertas')}
                  className="text-ff-coral font-semibold hover:underline text-left"
                >
                  Ofertas
                </button>
              </li>
            </ul>
          </div>

          {/* Location & Schedule */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-ff-coral">
              Horario & Dirección
            </h3>
            <div className="space-y-3 text-sm text-ff-bg/80">
              <p className="flex items-start gap-2.5 leading-relaxed">
                <MapPin className="w-4 h-4 text-ff-coral shrink-0 mt-1" />
                <span>{config.direccion_texto}</span>
              </p>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-ff-coral shrink-0 mt-1" />
                <div className="space-y-1">
                  {STORE_SCHEDULE_DISPLAY.map((row) => (
                    <p key={row.days}>
                      <span className="text-ff-bg/65">{row.days}:</span>{' '}
                      <span className="font-semibold text-ff-bg">{row.hours}</span>
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright + Discreet Admin Link (Flower Flower ONLY, no external agency credits) */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ff-bg/65">
          <p>
            © {new Date().getFullYear()} Florería Flower Flower · Distribuidor Floral. Todos los derechos reservados.
          </p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-ff-bg/55 hover:text-ff-bg transition-colors py-1"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Panel administrativo</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
