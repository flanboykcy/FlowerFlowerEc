import {
  useEffect,
  useMemo,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import {
  Check,
  Clock,
  Copy,
  Gift,
  Instagram,
  Minus,
  Plus,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react';
import type {
  Categoria,
  Extra,
  ExtraSeleccionado,
  OpcionTamano,
  Producto,
} from '../types/catalog';
import {
  getProductSubLabel,
  isDesayunosCategory,
} from '../utils/desayunos';
import { formatPrice, getProductSizeOptions } from '../utils/format';
import { buildProductWhatsAppUrl } from '../utils/whatsapp';
import { useStoreHours } from '../hooks/useStoreHours';
import { getExtraCategoryIcon } from './ExtrasSection';
import { ImageLightbox, type LightboxImage } from './ImageLightbox';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProductDetailModalProps {
  producto: Producto | null;
  categoria?: Categoria | null;
  extras?: Extra[];
  whatsappNumber?: string;
  onClose: () => void;
}

export function ProductDetailModal({
  producto,
  categoria,
  extras = [],
  whatsappNumber,
  onClose,
}: ProductDetailModalProps) {
  const hours = useStoreHours();
  const [copied, setCopied] = useState(false);

  const photos = useMemo(() => {
    if (!producto) return [];
    const list: string[] = [];
    if (producto.imagen_url) list.push(producto.imagen_url);
    for (const extraUrl of producto.galeria_urls ?? []) {
      if (extraUrl && !list.includes(extraUrl)) list.push(extraUrl);
    }
    return list.length > 0 ? list : ['/demo/cum-001.jpg'];
  }, [producto]);

  const sizeOptions = useMemo(
    () => (producto ? getProductSizeOptions(producto) : []),
    [producto]
  );

  const activeExtras = useMemo(
    () =>
      extras
        .filter((e) => e.activo)
        .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)),
    [extras]
  );

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<OpcionTamano | null>(null);
  const [extraCounts, setExtraCounts] = useState<Record<string, number>>({});
  const [bouquetLightboxOpen, setBouquetLightboxOpen] = useState(false);
  const [zoomedExtra, setZoomedExtra] = useState<Extra | null>(null);

  // Desktop hover magnifier state (strictly enabled only on fine-pointer desktop devices)
  const [canHoverZoom, setCanHoverZoom] = useState(false);
  const [isHoverZooming, setIsHoverZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (min-width: 768px)'
    );
    const sync = () => {
      setCanHoverZoom(mq.matches);
      if (!mq.matches) setIsHoverZooming(false);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    setActivePhotoIdx(0);
    setCopied(false);
    setSelectedSize(sizeOptions[0] ?? null);
    setExtraCounts({});
    setBouquetLightboxOpen(false);
    setZoomedExtra(null);
    setIsHoverZooming(false);
  }, [producto?.id, sizeOptions]);

  const anyLightboxOpen = bouquetLightboxOpen || Boolean(zoomedExtra);

  useEffect(() => {
    if (!producto) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !anyLightboxOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [producto, anyLightboxOpen, onClose]);

  const selectedExtras: ExtraSeleccionado[] = useMemo(
    () =>
      activeExtras
        .map((extra) => ({ extra, cantidad: extraCounts[extra.id] ?? 0 }))
        .filter((item) => item.cantidad > 0),
    [activeExtras, extraCounts]
  );

  const extrasSubtotal = useMemo(
    () =>
      selectedExtras.reduce(
        (sum, item) => sum + Number(item.extra.precio) * item.cantidad,
        0
      ),
    [selectedExtras]
  );

  const bouquetLightboxImages: LightboxImage[] = useMemo(
    () =>
      photos.map((url, idx) => ({
        url,
        alt: producto
          ? `${producto.titulo} (${producto.codigo}) — foto ${idx + 1}`
          : `Foto ${idx + 1}`,
      })),
    [photos, producto]
  );

  if (!producto) return null;

  const hasMultiSizes = sizeOptions.length > 1;
  const activeOption = selectedSize ?? sizeOptions[0];
  const basePrice = Number(activeOption?.precio ?? producto.precio);
  const estimatedTotal = basePrice + extrasSubtotal;
  const isAgotado = producto.estado === 'agotado';
  const isDesayuno = isDesayunosCategory(categoria);
  const productSubLabel = getProductSubLabel(producto.tipo_flor, categoria);

  const adjustExtra = (extraId: string, delta: number) => {
    setExtraCounts((prev) => {
      const next = Math.max(0, Math.min(50, (prev[extraId] ?? 0) + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[extraId];
        return copy;
      }
      return { ...prev, [extraId]: next };
    });
  };

  const handlePhotoMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!canHoverZoom) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(
      0,
      Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const y = Math.max(
      0,
      Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)
    );
    setZoomOrigin({ x, y });
    if (!isHoverZooming) setIsHoverZooming(true);
  };

  const handlePhotoMouseLeave = () => {
    if (isHoverZooming) setIsHoverZooming(false);
  };

  const openBouquetLightbox = () => {
    setIsHoverZooming(false);
    setBouquetLightboxOpen(true);
  };

  const whatsappUrl = buildProductWhatsAppUrl({
    producto,
    categoria,
    tamano: hasMultiSizes ? activeOption : null,
    extras: selectedExtras,
    whatsappNumber,
  });

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(producto.codigo);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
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

      {/* Modal Surface — Controlled Height on Desktop (no double scroll, no empty void) */}
      <div className="relative z-10 w-full max-w-5xl max-h-[92vh] overflow-y-auto overscroll-contain md:h-[88vh] md:max-h-[780px] md:overflow-hidden rounded-t-3xl sm:rounded-3xl bg-ff-surface border border-ff-border shadow-2xl">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle del ramo"
          className="absolute top-3.5 right-3.5 z-30 inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-ff-surface/95 backdrop-blur-sm border border-ff-border text-ff-vino shadow-md hover:bg-ff-vino hover:text-ff-bg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 md:h-full">
          {/* Left Column (Fixed on Desktop, Vertically Centered, Interactive Hover Zoom + Click Lightbox) */}
          <div className="md:col-span-5 bg-ff-bg/75 p-4 sm:p-6 flex flex-col justify-center gap-3 md:h-full md:border-r md:border-ff-border">
            <div
              role="button"
              tabIndex={0}
              aria-label={`Ampliar fotografía de ${producto.titulo}`}
              onClick={openBouquetLightbox}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openBouquetLightbox();
                }
              }}
              onMouseEnter={() => {
                if (canHoverZoom) setIsHoverZooming(true);
              }}
              onMouseMove={handlePhotoMouseMove}
              onMouseLeave={handlePhotoMouseLeave}
              className="group relative aspect-[4/5] w-full max-w-[380px] md:max-w-none mx-auto md:max-h-[580px] overflow-hidden rounded-2xl bg-ff-blush border border-ff-border shadow-ff-soft cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-ff-vino/50"
            >
              <img
                src={photos[activePhotoIdx] ?? photos[0]}
                alt={`${producto.titulo} (${producto.codigo})`}
                style={
                  canHoverZoom
                    ? {
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                      }
                    : undefined
                }
                className={`h-full w-full object-cover will-change-transform ${
                  canHoverZoom && isHoverZooming
                    ? 'scale-[2.2] transition-transform duration-150 ease-out'
                    : 'scale-100 transition-transform duration-200 ease-out'
                }`}
              />

              {isAgotado && (
                <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full bg-ff-text/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-ff-bg">
                  Agotado temporalmente
                </span>
              )}
              {!isAgotado && producto.etiqueta && (
                <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full bg-ff-cereza px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-sm">
                  {producto.etiqueta}
                </span>
              )}

              {/* Discreet Bottom-Right Magnifier Pill (clear of top-left badge) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openBouquetLightbox();
                }}
                onMouseEnter={(e) => {
                  e.stopPropagation();
                  setIsHoverZooming(false);
                }}
                aria-label="Ver foto en pantalla completa"
                className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full bg-[#FFF8F3]/90 backdrop-blur-sm text-[#7A0F18] text-xs font-semibold shadow-sm border border-[#EFE0DA] hover:bg-[#FFF8F3] transition-colors"
              >
                <ZoomIn className="w-3.5 h-3.5 shrink-0" />
                <span>Ampliar</span>
              </button>
            </div>

            {photos.length > 1 && (
              <div className="flex items-center justify-center gap-2.5 overflow-x-auto ff-touch-scroll-x touch-pan-x touch-pan-y no-scrollbar pb-1">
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

          {/* Right Column (Single Smooth Scroll Upper Area + Fixed Checkout Footer) */}
          <div className="md:col-span-7 flex flex-col md:h-full md:overflow-hidden">
            {/* Single Scrollable Content Area */}
            <div className="p-5 sm:p-6 lg:p-7 space-y-5 md:flex-1 md:overflow-y-auto ff-scrollbar-y overscroll-contain">
              {/* Prominent SKU Code + Copy + Optional Instagram Pill */}
              <div className="flex flex-wrap items-center gap-2 pr-12">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ff-burdeos px-3.5 py-1.5 text-xs sm:text-sm font-bold tracking-wider text-ff-bg">
                  <Sparkles className="w-3.5 h-3.5 text-ff-coral" />
                  Código: {producto.codigo}
                </span>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full border border-ff-border bg-ff-bg text-xs font-semibold text-ff-vino hover:bg-ff-blush transition-colors"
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

                {producto.instagram_url && (
                  <a
                    href={producto.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full border border-ff-border bg-ff-surface text-xs font-semibold text-ff-vino hover:bg-ff-blush transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                    Ver en Instagram
                  </a>
                )}
              </div>

              {/* Category + Flower/Gender Tags & Title */}
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-ff-muted">
                  {categoria?.nombre ?? 'Catálogo Flower Flower'} ·{' '}
                  {productSubLabel}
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
                          className={`select-none flex flex-col items-center justify-center min-h-[64px] px-2 py-2.5 rounded-2xl border transition-all ${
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
                    {isDesayuno ? 'Precio del desayuno' : 'Precio del arreglo'}
                  </span>
                  <span className="font-serif text-2xl font-semibold text-ff-vino">
                    {formatPrice(producto.precio)}
                  </span>
                </div>
              )}

              {/* Extras Section — No Internal Scroll (Flows in Single Right-Column Scroll) */}
              {activeExtras.length > 0 && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-ff-vino">
                      <Gift className="w-4 h-4 shrink-0" />
                      {isDesayuno
                        ? 'Añade extras a tu desayuno (opcional)'
                        : 'Añade extras a tu ramo (opcional)'}
                    </span>
                    {selectedExtras.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setExtraCounts({})}
                        className="text-xs font-semibold text-ff-muted hover:text-ff-cereza transition-colors"
                      >
                        Limpiar extras
                      </button>
                    )}
                  </div>

                  {/* Mobile: Comfortable Vertical List (64px photo) | PC: 2-Column Boutique Cards (h-28 hero photo) */}
                  <div className="flex flex-col gap-2.5 md:grid md:grid-cols-2 md:gap-3">
                    {activeExtras.map((extra) => {
                      const qty = extraCounts[extra.id] ?? 0;
                      const Icon = getExtraCategoryIcon(extra.categoria);
                      const hasPhoto = Boolean(extra.imagen_url);

                      return (
                        <div
                          key={extra.id}
                          className={`group flex items-center gap-3 md:flex-col md:items-stretch rounded-2xl p-2.5 md:p-3 border transition-all ${
                            qty > 0
                              ? 'bg-ff-blush/65 border-ff-vino/50 shadow-sm'
                              : 'bg-ff-surface border-ff-border hover:border-ff-vino/30'
                          }`}
                        >
                          {/* Photo / Icon Slot — Opens Reusable Full-Screen Zoom Lightbox */}
                          {hasPhoto ? (
                            <button
                              type="button"
                              onClick={() => setZoomedExtra(extra)}
                              aria-label={`Ampliar foto de ${extra.nombre}`}
                              title="Ver foto en grande"
                              className="relative w-16 h-16 md:h-28 md:w-full shrink-0 overflow-hidden rounded-xl bg-[#FAF5F0] border border-ff-border/60 cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-ff-vino/50"
                            >
                              <img
                                src={extra.imagen_url ?? ''}
                                alt={extra.nombre}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <span className="absolute bottom-1.5 right-1.5 inline-flex items-center justify-center h-6 w-6 rounded-full bg-[#FFF8F3]/90 text-[#7A0F18] backdrop-blur-sm shadow-sm md:opacity-90 md:group-hover:opacity-100 transition-opacity">
                                <ZoomIn className="w-3.5 h-3.5" />
                              </span>
                            </button>
                          ) : (
                            <div className="w-16 h-16 md:h-28 md:w-full shrink-0 rounded-xl bg-[#FAF5F0] border border-ff-border/60 flex flex-col items-center justify-center gap-1.5 text-ff-vino select-none">
                              <span className="inline-flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full bg-ff-blush/85 border border-ff-coral/30">
                                <Icon className="w-5 h-5 md:w-6 md:h-6 stroke-[1.6]" />
                              </span>
                              <span className="hidden md:block text-[10px] font-semibold uppercase tracking-[0.14em] text-ff-muted">
                                {extra.categoria}
                              </span>
                            </div>
                          )}

                          {/* Text + Price + Stepper */}
                          <div className="flex-1 min-w-0 flex items-center justify-between gap-2.5 md:flex-col md:items-stretch md:justify-between md:gap-2.5">
                            <div className="min-w-0">
                              <p className="text-[13px] sm:text-sm font-semibold text-ff-text leading-snug line-clamp-2 md:min-h-[2.5rem]">
                                {extra.nombre}
                              </p>
                              <p className="text-xs font-bold text-ff-vino mt-1 md:hidden">
                                {formatPrice(extra.precio)}{' '}
                                <span className="text-[11px] font-normal text-ff-muted">
                                  {extra.unidad}
                                </span>
                              </p>
                            </div>

                            {/* Bottom Row on PC (Price + Stepper) / Right Side on Mobile (Stepper) */}
                            <div className="flex items-center justify-end md:justify-between gap-2 shrink-0 md:pt-2 md:border-t md:border-ff-border/60">
                              <p className="hidden md:block text-sm font-bold text-ff-vino leading-tight">
                                {formatPrice(extra.precio)}{' '}
                                <span className="text-[11px] font-normal text-ff-muted">
                                  {extra.unidad}
                                </span>
                              </p>

                              <div className="inline-flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => adjustExtra(extra.id, -1)}
                                  disabled={qty === 0}
                                  aria-label={`Quitar ${extra.nombre}`}
                                  className="select-none inline-flex items-center justify-center h-8 w-8 rounded-lg border border-ff-border bg-ff-surface text-ff-vino hover:bg-ff-blush disabled:opacity-35 disabled:pointer-events-none transition-colors"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span
                                  className="w-6 text-center text-xs font-bold text-ff-text tabular-nums select-none"
                                  aria-live="polite"
                                >
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => adjustExtra(extra.id, 1)}
                                  aria-label={`Añadir ${extra.nombre}`}
                                  className="select-none inline-flex items-center justify-center h-8 w-8 rounded-lg bg-ff-vino text-ff-bg hover:bg-ff-burdeos transition-colors"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Pinned Bottom Bar: Live Estimated Total + WhatsApp CTA */}
            <div className="shrink-0 sticky bottom-0 md:static z-20 border-t border-[#EEDFD6] bg-[#FFF8F3] px-5 sm:px-6 lg:px-7 pt-4 pb-4 sm:pb-5 space-y-2.5 shadow-[0_-8px_24px_-12px_rgba(74,9,16,0.12)] md:shadow-none">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ff-muted">
                    Total estimado
                  </p>
                  {selectedExtras.length > 0 ? (
                    <p className="text-xs text-ff-muted mt-0.5 truncate">
                      {isDesayuno ? 'Desayuno' : 'Ramo'}{' '}
                      {formatPrice(basePrice)} + Extras{' '}
                      {formatPrice(extrasSubtotal)}
                    </p>
                  ) : (
                    <p className="text-xs text-ff-muted mt-0.5 truncate">
                      {hasMultiSizes
                        ? `Tamaño ${activeOption?.nombre}`
                        : isDesayuno
                          ? 'Precio del desayuno'
                          : 'Precio del arreglo'}
                    </p>
                  )}
                </div>
                <span className="font-serif text-2xl sm:text-[1.75rem] font-semibold text-ff-vino shrink-0 leading-none">
                  {formatPrice(estimatedTotal)}
                </span>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 rounded-2xl bg-ff-whatsapp text-white text-sm sm:text-base font-semibold shadow-md hover:brightness-110 transition-all"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span>
                  {isAgotado
                    ? `Consultar disponibilidad (${producto.codigo})`
                    : `Pedir por WhatsApp · ${formatPrice(estimatedTotal)}`}
                </span>
              </a>

              {!hours.isOpen && (
                <div className="flex items-start gap-2 text-[11px] text-ff-muted leading-snug pt-0.5">
                  <Clock className="w-3.5 h-3.5 text-ff-vino shrink-0 mt-0.5" />
                  <p>{hours.detailMessage}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reusable Full-Screen Lightbox for Bouquet Gallery Photos */}
      {bouquetLightboxOpen && (
        <ImageLightbox
          images={bouquetLightboxImages}
          initialIndex={activePhotoIdx}
          title={producto.titulo}
          subtitle={`${producto.codigo} · ${categoria?.nombre ?? productSubLabel}`}
          onIndexChange={setActivePhotoIdx}
          onClose={() => setBouquetLightboxOpen(false)}
        />
      )}

      {/* Reusable Full-Screen Lightbox for Extra Photo (keeps modal & selected extras intact) */}
      {zoomedExtra && zoomedExtra.imagen_url && (
        <ImageLightbox
          images={[{ url: zoomedExtra.imagen_url, alt: zoomedExtra.nombre }]}
          title={zoomedExtra.nombre}
          subtitle={zoomedExtra.categoria}
          priceLabel={`${formatPrice(zoomedExtra.precio)} ${zoomedExtra.unidad}`}
          description={zoomedExtra.descripcion}
          onClose={() => setZoomedExtra(null)}
        />
      )}
    </div>
  );
}
