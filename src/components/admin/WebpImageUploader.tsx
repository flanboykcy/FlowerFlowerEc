import { useId, useState, type ChangeEvent } from 'react';
import { CheckCircle2, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import {
  compressImageToWebp,
  type CompressedImageResult,
} from '../../utils/imageCompressor';
import { formatBytes } from '../../utils/format';

interface WebpImageUploaderProps {
  label: string;
  helperText?: string;
  currentUrl: string | null;
  pendingResult: CompressedImageResult | null;
  onCompressed: (result: CompressedImageResult) => void;
  onClear?: () => void;
  aspectClass?: string;
}

export function WebpImageUploader({
  label,
  helperText,
  currentUrl,
  pendingResult,
  onCompressed,
  onClear,
  aspectClass = 'aspect-[4/5]',
}: WebpImageUploaderProps) {
  const inputId = useId();
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewUrl = pendingResult?.previewUrl ?? currentUrl;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    if (!file.type.startsWith('image/')) {
      setError('Selecciona una imagen válida (JPG, PNG o WebP).');
      return;
    }

    setCompressing(true);
    setError(null);
    try {
      const result = await compressImageToWebp(file, {
        maxDimension: 1000,
        quality: 0.84,
      });
      onCompressed(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo comprimir la imagen.'
      );
    } finally {
      setCompressing(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
        >
          {label}
        </label>
        {previewUrl && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs font-semibold text-ff-cereza hover:underline"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Quitar
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-dashed border-ff-vino/35 bg-ff-bg/60 p-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {/* Preview Box */}
          <div
            className={`relative w-24 shrink-0 overflow-hidden rounded-xl bg-ff-blush border border-ff-border ${aspectClass}`}
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Vista previa"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center text-ff-muted p-2 text-center">
                <ImagePlus className="w-6 h-6 opacity-60" />
                <span className="text-[10px] mt-1">Sin foto</span>
              </div>
            )}
          </div>

          {/* Controls & Compression Stats */}
          <div className="flex-1 min-w-0 space-y-2 w-full">
            <label
              htmlFor={inputId}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-4 rounded-xl bg-ff-vino text-ff-bg text-xs sm:text-sm font-semibold hover:bg-ff-burdeos transition-colors cursor-pointer"
            >
              {compressing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Optimizando a WebP...
                </>
              ) : (
                <>
                  <ImagePlus className="w-4 h-4" />
                  {previewUrl ? 'Cambiar foto (.webp)' : 'Subir foto (.webp)'}
                </>
              )}
            </label>

            <input
              id={inputId}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />

            <p className="text-[11px] text-ff-muted leading-relaxed">
              {helperText ??
                'Se redimensiona automáticamente a máx. 1000px y se convierte a .webp optimizado.'}
            </p>

            {/* Compression Savings Pill */}
            {pendingResult && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 flex flex-wrap items-center gap-x-2 gap-y-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-semibold">
                  {formatBytes(pendingResult.originalSizeBytes)} →{' '}
                  {formatBytes(pendingResult.compressedSizeBytes)}
                </span>
                <span className="rounded-full bg-emerald-600 text-white px-2 py-0.5 text-[10px] font-bold">
                  -{pendingResult.savedPercent}% ahorro · WebP
                </span>
                <span className="text-[11px] text-emerald-700">
                  ({pendingResult.width}×{pendingResult.height}px)
                </span>
              </div>
            )}

            {error && (
              <p className="text-xs font-medium text-ff-cereza">{error}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
