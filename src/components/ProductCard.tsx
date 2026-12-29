import { Eye } from 'lucide-react';
import type { Categoria, Producto } from '../types/catalog';
import { getProductSubLabel } from '../utils/desayunos';
import {
  formatProductPriceRange,
  getProductSizeOptions,
  hasMultipleSizes,
} from '../utils/format';
import { buildProductWhatsAppUrl } from '../utils/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProductCardProps {
  producto: Producto;
  categoria?: Categoria | null;
  whatsappNumber?: string;
  onSelect: (producto: Producto) => void;
}

export function ProductCard({
  producto,
  categoria,
  whatsappNumber,
  onSelect,
}: ProductCardProps) {
  const isAgotado = producto.estado === 'agotado';
  const multiSizes = hasMultipleSizes(producto);
  const sizeOptions = getProductSizeOptions(producto);
  const priceDisplay = formatProductPriceRange(producto);

  const whatsappUrl = buildProductWhatsAppUrl({
    producto,
    categoria,
    tamano: null,
    whatsappNumber,
  });

  const badgeText = isAgotado ? 'Agotado' : producto.etiqueta;
  const badgeStyle = isAgotado
    ? 'bg-ff-text/85 text-ff-bg'
    : producto.etiqueta === 'Promo' || producto.etiqueta === 'Top'
      ? 'bg-ff-cereza text-white'
      : 'bg-ff-vino text-ff-bg';

  return (
    <article
      onClick={() => onSelect(producto)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(producto);
        }
      }}
      className="group h-full flex flex-col rounded-2xl bg-ff-surface border border-ff-border shadow-ff-card hover:shadow-ff-hover transition-all duration-300 overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-ff-vino/40"
    >
      {/* Vertical 4:5 Editorial Photo (fixed aspect, never shrinks) */}
      <div className="relative aspect-[4/5] w-full shrink-0 overflow-hidden bg-ff-blush/50">
        <img
          src={producto.imagen_url || '/demo/cum-001.jpg'}
          alt={`${producto.titulo} (${producto.codigo})`}
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            isAgotado ? 'grayscale-[35%] opacity-85' : ''
          }`}
        />

        {/* Top-left SKU Code Pill */}
        <span className="absolute top-3 left-3 rounded-full bg-ff-burdeos/92 backdrop-blur-sm px-3 py-1 text-xs font-bold tracking-wider text-ff-bg shadow-sm border border-white/15">
          {producto.codigo}
        </span>

        {/* Top-right Optional Badge / Agotado */}
        {badgeText && (
          <span
            className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm ${badgeStyle}`}
          >
            {badgeText}
          </span>
        )}

        {/* Subtle Quick View Pill on Hover (Desktop) */}
        <span className="pointer-events-none absolute bottom-3 right-3 hidden sm:inline-flex items-center gap-1.5 rounded-full bg-ff-surface/92 backdrop-blur-sm px-3 py-1.5 text-xs font-semibold text-ff-vino shadow-sm opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <Eye className="w-3.5 h-3.5" />
          Ver detalle
        </span>
      </div>

      {/* Card Body with strict uniform slot heights */}
      <div className="p-5 flex-1 flex flex-col">
        <p className="text-xs font-semibold uppercase tracking-wide text-ff-muted line-clamp-1 min-h-[1.125rem]">
          {categoria?.nombre ?? 'Colección'} ·{' '}
          {getProductSubLabel(producto.tipo_flor, categoria)}
        </p>

        <h3 className="font-serif text-lg sm:text-[1.18rem] font-medium text-ff-text leading-snug line-clamp-2 min-h-[3.25rem] mt-1.5 group-hover:text-ff-vino transition-colors">
          {producto.titulo}
        </h3>

        {/* Bottom Block Anchored Uniformly */}
        <div className="mt-auto pt-4 flex flex-col gap-3">
          <div className="pt-3 border-t border-ff-border/70 min-h-[2rem] flex items-center justify-between gap-2">
            <span className="text-base sm:text-lg font-bold text-ff-vino tracking-tight whitespace-nowrap">
              {priceDisplay}
            </span>

            {multiSizes && (
              <div
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-ff-muted shrink-0"
                title="Tamaños disponibles"
              >
                {sizeOptions.map((opt, idx) => (
                  <span key={opt.clave} className="inline-flex items-center">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-ff-blush text-ff-vino text-[10px] font-bold">
                      {opt.clave}
                    </span>
                    {idx < sizeOptions.length - 1 && (
                      <span className="mx-0.5 text-ff-border">·</span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              isAgotado
                ? 'bg-ff-blush text-ff-vino hover:bg-ff-vino hover:text-ff-bg'
                : 'bg-ff-whatsapp text-white hover:brightness-110 shadow-sm'
            }`}
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            <span>
              {isAgotado ? 'Consultar disponibilidad' : 'Pedir por WhatsApp'}
            </span>
          </a>
        </div>
      </div>
    </article>
  );
}
