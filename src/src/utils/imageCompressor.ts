export interface CompressedImageResult {
  file: File;
  blob: Blob;
  previewUrl: string;
  originalSizeBytes: number;
  compressedSizeBytes: number;
  savedPercent: number;
  width: number;
  height: number;
}

export interface CompressImageOptions {
  maxDimension?: number;
  quality?: number;
  targetMaxBytes?: number;
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No se pudo leer la imagen seleccionada.'));
    };
    img.src = objectUrl;
  });
}

function canvasToWebpBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Error al convertir la imagen a formato WebP.'));
          return;
        }
        resolve(blob);
      },
      'image/webp',
      quality
    );
  });
}

/**
 * Resizes an uploaded image to max 1000px on its longest edge and converts it to WebP
 * (default quality ~0.84, gently stepping down if still over 160 KB to land near 60-140 KB).
 */
export async function compressImageToWebp(
  inputFile: File,
  options: CompressImageOptions = {}
): Promise<CompressedImageResult> {
  const maxDimension = options.maxDimension ?? 1000;
  const initialQuality = options.quality ?? 0.84;
  const targetMaxBytes = options.targetMaxBytes ?? 150 * 1024;

  const img = await loadImageFromFile(inputFile);
  let targetWidth = img.naturalWidth || img.width;
  let targetHeight = img.naturalHeight || img.height;

  if (targetWidth > maxDimension || targetHeight > maxDimension) {
    if (targetWidth >= targetHeight) {
      targetHeight = Math.round((targetHeight * maxDimension) / targetWidth);
      targetWidth = maxDimension;
    } else {
      targetWidth = Math.round((targetWidth * maxDimension) / targetHeight);
      targetHeight = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Tu navegador no soporta compresión de imágenes por canvas.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  let quality = initialQuality;
  let blob = await canvasToWebpBlob(canvas, quality);

  // Gently adjust quality down to stay crisp while keeping file lightweight (~60-140 KB)
  while (blob.size > targetMaxBytes && quality > 0.62) {
    quality = Number((quality - 0.06).toFixed(2));
    blob = await canvasToWebpBlob(canvas, quality);
  }

  const baseName = inputFile.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-');
  const fileName = `${baseName || 'ramo'}-${Date.now()}.webp`;
  const webpFile = new File([blob], fileName, {
    type: 'image/webp',
    lastModified: Date.now(),
  });

  const originalSizeBytes = inputFile.size;
  const compressedSizeBytes = blob.size;
  const savedPercent =
    originalSizeBytes > 0
      ? Math.max(0, Math.round(((originalSizeBytes - compressedSizeBytes) / originalSizeBytes) * 100))
      : 0;

  const previewUrl = URL.createObjectURL(blob);

  return {
    file: webpFile,
    blob,
    previewUrl,
    originalSizeBytes,
    compressedSizeBytes,
    savedPercent,
    width: targetWidth,
    height: targetHeight,
  };
}
