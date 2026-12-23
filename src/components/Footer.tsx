import { Link } from 'react-router-dom';
import { Clock, Instagram, Lock, MapPin, Sparkles } from 'lucide-react';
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
  // 9 categorías + Ofertas = 10 enlaces (5 filas simétricas de 2 columnas)
  const activeCategories = categorias
    .filter((c) => c.activo)
    .sort((a, b) => a.orden - b.orden)
    .slice(0, 9);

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
      <div className="max-w-7xl mx-auto px-6 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Columna 1: Marca y contacto */}
          <div className="md:col-span-5 flex flex-col items-start text-left">
            <div className="inline-flex items-center h-12 md:h-14 overflow-hidden mb-4">
              <BrandLogo
                variant="light"
                src="/logo-flowerflower-light.png"
                imgClassName="h-[78px] md:h-[88px] w-auto max-w-none object-contain"
              />
            </div>

            <p className="max-w-sm text-sm leading-relaxed text-[#F5E6E0]/85">
              Distribuidor Floral en La Libertad, Ecuador. Ramos frescos, box flowers y decoración editorial con pedidos directos por código vía WhatsApp.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full bg-ff-whatsapp text-white text-xs font-semibold hover:brightness-110 transition-all shadow-sm"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>0981923212</span>
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full border border-white/20 bg-white/5 text-[#FFF8F3] text-xs font-semibold hover:bg-white/15 transition-colors"
              >
                <Instagram className="w-4 h-4 shrink-0" />
                <span>@{instagramHandle}</span>
              </a>
            </div>
          </div>

          {/* Columna 2: Categorías */}
          <div className="md:col-span-4 text-left">
            <h3 className="font-sans text-xs font-semibold tracking-[0.16em] uppercase text-[#E9B8C2] mb-4">
              Categorías
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#FFF8F3]/85">
              {activeCategories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => handleChoose(cat.id)}
                    className="hover:text-white transition-colors text-left leading-snug"
                  >
                    {cat.nombre}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => handleChoose('ofertas')}
                  className="inline-flex items-center gap-1.5 text-[#FCD34D] hover:text-[#FDE68A] font-medium transition-colors text-left leading-snug"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Ofertas</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Columna 3: Horario & Dirección */}
          <div className="md:col-span-3 text-left">
            <h3 className="font-sans text-xs font-semibold tracking-[0.16em] uppercase text-[#E9B8C2] mb-4">
              Horario &amp; Dirección
            </h3>
            <div className="space-y-3.5 text-sm text-[#FFF8F3]/85">
              <div className="flex items-start gap-2.5 leading-relaxed">
                <MapPin className="w-4 h-4 text-[#E9B8C2] shrink-0 mt-0.5" />
                <span>{config.direccion_texto}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#E9B8C2] shrink-0 mt-0.5" />
                <div className="space-y-1.5 leading-snug">
                  {STORE_SCHEDULE_DISPLAY.map((row) => (
                    <p key={row.days}>
                      <span className="text-[#F5E6E0]/70">{row.days}:</span>{' '}
                      <span className="font-semibold text-[#FFF8F3]">
                        {row.hours}
                      </span>
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Barra inferior */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F5E6E0]/65">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} Florería Flower Flower · Distribuidor Floral. Todos los derechos reservados.
          </p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-[#F5E6E0]/65 hover:text-[#FFF8F3] transition-colors py-1 shrink-0"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Panel administrativo</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
