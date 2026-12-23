import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Instagram,
  Sparkles,
  X,
} from 'lucide-react';
import type { Categoria, OpcionTamano, Producto } from '../types/catalog';
import { formatPrice, getProductSizeOptions } from '../utils/format';
import { buildProductWhatsAppUrl } from '../utils/whatsapp';
import { useStoreHours } from '../hooks/useStoreHours';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProductDetailModalProps {
  producto: Producto | null;
  categoria?: Categoria | null;
  whatsappNumber?: string;
  onClose: () => void;
}

export function ProductDetailModal({
  producto,
  categoria,
  whatsappNumber,
  onClose,
}: ProductDetailModalProps) {
  const hours = useStoreHours();
  const [copied, setCopied] = useState(false);

  const photos = useMemo(() => {
    if (!producto) return [];
    const list: string[] = [];
    if (producto.imagen_url) list.push(producto.imagen_url);
    for (const extra of producto.galeria_urls ?? []) {
      if (extra && !list.includes(extra)) list.push(extra);
    }
    return list.length > 0 ? list : ['/demo/cum-001.jpg'];
  }, [producto]);

  const sizeOptions = useMemo(
    () => (producto ? getProductSizeOptions(producto) : []),
    [producto]
  );

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<OpcionTamano | null>(null);

  useEffect(() => {
    setActivePhotoIdx(0);
    setCopied(false);
    setSelectedSize(sizeOptions[0] ?? null);
  }, [producto?.id, sizeOptions]);

  useEffect(() => {
    if (!producto) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [producto, onClose]);

  if (!producto) return null;

  const hasMultiSizes = sizeOptions.length > 1;
  const activeOption = selectedSize ?? sizeOptions[0];
  const isAgotado = producto.estado === 'agotado';

  const whatsappUrl = buildProductWhatsAppUrl({
    producto,
    categoria,
    tamano: hasMultiSizes ? activeOption : null,
    whatsappNumber,
  });

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(producto.codigo);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy
      const input = document.createElement('input');
      input.value = producto.codigo;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ff-burdeos/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Surface */}
      <div className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-3xl bg-ff-surface border border-ff-border shadow-2xl">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle del ramo"
          className="absolute top-3.5 right-3.5 z-20 inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-ff-surface/90 backdrop-blur-sm border border-ff-border text-ff-vino shadow-md hover:bg-ff-vino hover:text-ff-bg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Column: Main Photo + Gallery Thumbnails */}
          <div className="md:col-span-6 bg-ff-bg/70 p-4 sm:p-6 flex flex-col gap-3">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-ff-blush border border-ff-border">
              <img
                src={photos[activePhotoIdx] ?? photos[0]}
                alt={`${producto.titulo} (${producto.codigo})`}
                className="h-full w-full object-cover"
              />
              {isAgotado && (
                <span className="absolute top-3 left-3 rounded-full bg-ff-text/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-ff-bg">
                  Agotado temporalmente
                </span>
              )}
              {!isAgotado && producto.etiqueta && (
                <span className="absolute top-3 left-3 rounded-full bg-ff-cereza px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-sm">
                  {producto.etiqueta}
                </span>
              )}
            </div>

            {photos.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto ff-touch-scroll-x touch-pan-x touch-pan-y no-scrollbar pb-1">
                {photos.map((photoUrl, idx) => (
                  <button
                    key={`${photoUrl}-${idx}`}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    aria-label={`Ver foto ${idx + 1}`}
                    className={`relative h-16 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      activePhotoIdx === idx
                        ? 'border-ff-vino ring-2 ring-ff-vino/25'
                        : 'border-ff-border opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={photoUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Details, SKU Copy, Size Picker, WhatsApp CTA */}
          <div className="md:col-span-6 p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              {/* Prominent SKU Code + Copy Button */}
              <div className="flex flex-wrap items-center gap-2.5 pr-10">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ff-burdeos px-3.5 py-1.5 text-sm font-bold tracking-wider text-ff-bg">
                  <Sparkles className="w-3.5 h-3.5 text-ff-coral" />
                  Código: {producto.codigo}
                </span>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full border border-ff-border bg-ff-bg text-xs font-semibold text-ff-vino hover:bg-ff-blush transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-ff-whatsapp" />
                      ¡Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copiar código
                    </>
                  )}
                </button>
              </div>

              {/* Category + Flower Tags & Title */}
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-ff-muted">
                  {categoria?.nombre ?? 'Catálogo Flower Flower'} ·{' '}
                  {producto.tipo_flor}
                </p>
                <h2
                  id="modal-product-title"
                  className="font-serif text-2xl sm:text-3xl font-medium text-ff-text mt-1.5 leading-tight"
                >
                  {producto.titulo}
                </h2>
              </div>

              {/* Full Description */}
              {producto.descripcion && (
                <p className="text-sm sm:text-[15px] text-ff-muted leading-relaxed">
                  {producto.descripcion}
                </p>
              )}

              {/* Size Selector (only when multiple sizes exist) or Single Price */}
              {hasMultiSizes ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text">
                      Elige el tamaño
                    </span>
                    <span className="text-xs text-ff-muted">
                      Seleccionado:{' '}
                      <strong className="text-ff-vino">
                        {activeOption?.nombre}
                      </strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {sizeOptions.map((opt) => {
                      const isSelected = activeOption?.clave === opt.clave;
                      return (
                        <button
                          key={opt.clave}
                          type="button"
                          onClick={() => setSelectedSize(opt)}
                          className={`flex flex-col items-center justify-center min-h-[64px] px-2 py-2.5 rounded-2xl border transition-all ${
                            isSelected
                              ? 'border-ff-vino bg-ff-blush/80 text-ff-vino shadow-sm ring-1 ring-ff-vino'
                              : 'border-ff-border bg-ff-bg/50 text-ff-text hover:border-ff-vino/50'
                          }`}
                        >
                          <span className="text-[11px] font-bold uppercase tracking-wider">
                            {opt.clave} · {opt.nombre}
                          </span>
                          <span className="text-base font-bold mt-0.5">
                            {formatPrice(opt.precio)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-ff-bg border border-ff-border px-4 py-3.5 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-ff-muted">
                    Precio del arreglo
                  </span>
                  <span className="font-serif text-2xl font-semibold text-ff-vino">
                    {formatPrice(producto.precio)}
                  </span>
                </div>
              )}
            </div>

            {/* Action Buttons & Off-hours Friendly Notice */}
            <div className="space-y-3 pt-2 border-t border-ff-border">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 min-h-[50px] px-6 rounded-2xl bg-ff-whatsapp text-white text-sm sm:text-base font-semibold shadow-md hover:brightness-110 transition-all"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span>
                  {isAgotado
                    ? `Consultar disponibilidad (${producto.codigo})`
                    : `Pedir por WhatsApp · ${formatPrice(activeOption?.precio ?? producto.precio)}`}
                </span>
              </a>

              {producto.instagram_url && (
                <a
                  href={producto.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-2xl border border-ff-border bg-ff-bg text-ff-vino text-sm font-semibold hover:bg-ff-blush transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                  Ver en Instagram
                </a>
              )}

              {!hours.isOpen && (
                <div className="flex items-start gap-2.5 rounded-2xl bg-ff-blush/80 border border-ff-coral/30 p-3.5 text-xs text-ff-text leading-relaxed">
                  <Clock className="w-4 h-4 text-ff-vino shrink-0 mt-0.5" />
                  <p>{hours.detailMessage}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
