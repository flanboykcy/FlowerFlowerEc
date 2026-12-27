import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

export interface LightboxImage {
  url: string;
  alt: string;
}

interface ImageLightboxProps {
  images: LightboxImage[];
  initialIndex?: number;
  title?: string;
  subtitle?: string;
  priceLabel?: string;
  description?: string | null;
  onIndexChange?: (idx: number) => void;
  onClose: () => void;
}

const ZOOM_SCALE = 2.2;

export function ImageLightbox({
  images,
  initialIndex = 0,
  title,
  subtitle,
  priceLabel,
  description,
  onIndexChange,
  onClose,
}: ImageLightboxProps) {
  const safeInitial = Math.min(Math.max(0, initialIndex), Math.max(0, images.length - 1));
  const [currentIdx, setCurrentIdx] = useState(safeInitial);
  const [isZoomed, setIsZoomed] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({
    time: 0,
    x: 0,
    y: 0,
  });

  const hasMultiple = images.length > 1;
  const currentImage = images[currentIdx] ?? images[0];

  const clampPan = useCallback((nextX: number, nextY: number) => {
    const img = imgRef.current;
    if (!img) return { x: nextX, y: nextY };
    const baseW = img.offsetWidth || 320;
    const baseH = img.offsetHeight || 400;
    const maxX = Math.max(60, (baseW * (ZOOM_SCALE - 1)) / 2);
    const maxY = Math.max(60, (baseH * (ZOOM_SCALE - 1)) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  }, []);

  const resetZoom = useCallback(() => {
    setIsZoomed(false);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
  }, []);

  const goToSlide = useCallback(
    (nextIdx: number) => {
      if (images.length <= 1) return;
      const wrapped = (nextIdx + images.length) % images.length;
      setCurrentIdx(wrapped);
      resetZoom();
      onIndexChange?.(wrapped);
    },
    [images.length, onIndexChange, resetZoom]
  );

  const toggleZoomAtPoint = useCallback(
    (clientX?: number, clientY?: number) => {
      if (isZoomed) {
        resetZoom();
        return;
      }
      if (
        typeof clientX === 'number' &&
        typeof clientY === 'number' &&
        imgRef.current
      ) {
        const rect = imgRef.current.getBoundingClientRect();
        const offsetFromCenterX = clientX - (rect.left + rect.width / 2);
        const offsetFromCenterY = clientY - (rect.top + rect.height / 2);
        // Shift image toward the tapped point so the inspected area stays centered
        const targetPan = clampPan(
          -offsetFromCenterX * (ZOOM_SCALE - 1),
          -offsetFromCenterY * (ZOOM_SCALE - 1)
        );
        setPan(targetPan);
      } else {
        setPan({ x: 0, y: 0 });
      }
      setIsZoomed(true);
    },
    [clampPan, isZoomed, resetZoom]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowLeft' && hasMultiple) {
        e.preventDefault();
        goToSlide(currentIdx - 1);
      } else if (e.key === 'ArrowRight' && hasMultiple) {
        e.preventDefault();
        goToSlide(currentIdx + 1);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        if (!isZoomed) toggleZoomAtPoint();
      } else if (e.key === '-') {
        e.preventDefault();
        if (isZoomed) resetZoom();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [currentIdx, goToSlide, hasMultiple, isZoomed, onClose, resetZoom, toggleZoomAtPoint]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLImageElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();

    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      moved: false,
    };

    if (isZoomed) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDragging(true);
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLImageElement>) => {
    if (!isZoomed || dragRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    const clamped = clampPan(
      dragRef.current.originX + dx,
      dragRef.current.originY + dy
    );
    setPan(clamped);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLImageElement>) => {
    if (dragRef.current.pointerId !== e.pointerId) return;
    const wasMoved = dragRef.current.moved;
    dragRef.current.pointerId = null;
    setIsDragging(false);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    // Double-tap / double-click detection for touch & mouse
    if (!wasMoved) {
      const now = Date.now();
      const dist = Math.hypot(
        e.clientX - lastTapRef.current.x,
        e.clientY - lastTapRef.current.y
      );
      if (now - lastTapRef.current.time < 320 && dist < 32) {
        lastTapRef.current.time = 0;
        toggleZoomAtPoint(e.clientX, e.clientY);
      } else {
        lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
      }
    }
  };

  const handleBackdropClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!currentImage) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex flex-col select-none"
      role="dialog"
      aria-modal="true"
      aria-label={title ? `Visor ampliado: ${title}` : 'Visor ampliado de imagen'}
    >
      {/* Top Bar */}
      <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 text-white z-20">
        <div className="min-w-0 flex items-center gap-3">
          {hasMultiple && (
            <span className="shrink-0 rounded-full bg-white/15 border border-white/20 px-3 py-1 text-xs font-semibold tracking-wider text-white">
              {currentIdx + 1} / {images.length}
            </span>
          )}
          {(title || subtitle) && (
            <div className="min-w-0">
              {subtitle && (
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E9B8C2] truncate">
                  {subtitle}
                </p>
              )}
              {title && (
                <p className="font-serif text-sm sm:text-base font-medium text-[#FFF8F3] truncate">
                  {title}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Zoom Toggle + Close Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => toggleZoomAtPoint()}
            aria-label={isZoomed ? 'Alejar imagen' : 'Acercar imagen'}
            title={isZoomed ? 'Alejar (1x)' : 'Acercar (2.2x)'}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            {isZoomed ? (
              <>
                <ZoomOut className="w-4 h-4 shrink-0" />
                <span>1x</span>
              </>
            ) : (
              <>
                <ZoomIn className="w-4 h-4 shrink-0" />
                <span>2.2x</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar visor"
            title="Cerrar (Esc)"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-[#FFF8F3]/95 text-[#7A0F18] hover:bg-white shadow-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image Stage (Click outside photo closes) */}
      <div
        onClick={handleBackdropClick}
        className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden px-3 sm:px-14 py-2"
      >
        {/* Previous Arrow */}
        {hasMultiple && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goToSlide(currentIdx - 1);
            }}
            aria-label="Foto anterior"
            className="absolute left-2.5 sm:left-5 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/20 backdrop-blur-sm transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {/* High-res Image with Pan & 2.2x Zoom */}
        <img
          ref={imgRef}
          src={currentImage.url}
          alt={currentImage.alt}
          draggable={false}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${isZoomed ? ZOOM_SCALE : 1})`,
          }}
          className={`max-h-[85vh] max-w-[92vw] object-contain rounded-xl shadow-2xl touch-none will-change-transform ${
            isDragging ? 'transition-none' : 'transition-transform duration-200 ease-out'
          } ${
            isZoomed
              ? isDragging
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : 'cursor-zoom-in'
          }`}
        />

        {/* Next Arrow */}
        {hasMultiple && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goToSlide(currentIdx + 1);
            }}
            aria-label="Siguiente foto"
            className="absolute right-2.5 sm:right-5 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/20 backdrop-blur-sm transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Bottom Info / Guidance Bar */}
      <div
        onClick={handleBackdropClick}
        className="shrink-0 px-4 sm:px-6 pb-4 pt-2 flex flex-col items-center gap-2 z-20"
      >
        {(priceLabel || description) && (
          <div className="max-w-lg w-full rounded-2xl bg-black/55 border border-white/15 backdrop-blur-sm px-4 py-2.5 text-center space-y-1">
            {priceLabel && (
              <p className="text-sm font-bold text-[#FCD34D]">{priceLabel}</p>
            )}
            {description && (
              <p className="text-xs text-[#FFF8F3]/85 leading-relaxed line-clamp-2">
                {description}
              </p>
            )}
          </div>
        )}

        <p className="text-[11px] text-white/70 text-center">
          {isZoomed
            ? 'Arrastra la imagen para ver los detalles · Toca dos veces o pulsa 1x para alejar'
            : 'Toca dos veces la imagen o pulsa 2.2x para acercar los detalles'}
        </p>
      </div>
    </div>
  );
}
