import type {
  Categoria,
  ExtraSeleccionado,
  OpcionTamano,
  Producto,
} from '../types/catalog';
import {
  formatPrice,
  formatProductPriceRange,
  hasMultipleSizes,
} from './format';

export const DEFAULT_WHATSAPP_NUMBER = '593981923212';

/**
 * Sanitizes phone number to digits only for wa.me links.
 */
export function sanitizeWhatsAppNumber(raw?: string | null): string {
  const digits = (raw ?? DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
  if (!digits) return DEFAULT_WHATSAPP_NUMBER;
  if (digits.startsWith('0') && digits.length === 10) {
    return `593${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Determines whether the current origin is a publicly reachable production deployment
 * (as opposed to localhost / private loopback preview).
 */
export function isPublicProductionOrigin(origin: string): boolean {
  if (!origin) return false;
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolves the best bouquet preview / image URL to include in the WhatsApp message:
 * - On public production domains: `${origin}/ramo/${codigo}` (served via Vercel OG endpoint
 *   so WhatsApp renders the bouquet thumbnail automatically and redirects humans to `/?ramo=`).
 * - On localhost / undeployed previews: uses the direct absolute `imagen_url` of the bouquet.
 */
export function resolveProductPreviewLink(
  producto: Pick<Producto, 'codigo' | 'imagen_url'>,
  originOverride?: string
): string | null {
  const origin =
    originOverride ??
    (typeof window !== 'undefined' ? window.location.origin : '');

  if (isPublicProductionOrigin(origin)) {
    return `${origin.replace(/\/$/, '')}/ramo/${encodeURIComponent(producto.codigo)}`;
  }

  const rawImg = producto.imagen_url?.trim();
  if (rawImg && !rawImg.startsWith('data:')) {
    if (/^https?:\/\//i.test(rawImg)) {
      return rawImg;
    }
    if (origin) {
      const normalizedPath = rawImg.startsWith('/') ? rawImg : `/${rawImg}`;
      return `${origin.replace(/\/$/, '')}${normalizedPath}`;
    }
    return rawImg;
  }

  if (origin) {
    return `${origin.replace(/\/$/, '')}/ramo/${encodeURIComponent(producto.codigo)}`;
  }

  return null;
}

/**
 * Builds the exact WhatsApp prefilled message and wa.me URL for ordering a catalog bouquet.
 * Highlights the unique SKU code, includes optional selected extras + estimated total,
 * and appends the bouquet image/OG preview link.
 */
export function buildProductWhatsAppUrl(params: {
  producto: Producto;
  categoria?: Categoria | null;
  tamano?: OpcionTamano | null;
  extras?: ExtraSeleccionado[];
  whatsappNumber?: string | null;
  originOverride?: string;
}): string {
  const {
    producto,
    categoria,
    tamano,
    extras,
    whatsappNumber,
    originOverride,
  } = params;
  const phone = sanitizeWhatsAppNumber(whatsappNumber);
  const categoryName = categoria?.nombre ?? 'Catálogo Flower Flower';

  const basePrice = tamano ? Number(tamano.precio) : Number(producto.precio);

  let priceLine: string;
  if (tamano) {
    priceLine = `${tamano.nombre} (${formatPrice(tamano.precio)})`;
  } else if (hasMultipleSizes(producto)) {
    priceLine = formatProductPriceRange(producto);
  } else {
    priceLine = formatPrice(producto.precio);
  }

  const activeExtras = (extras ?? []).filter((item) => item.cantidad > 0);
  const previewLink = resolveProductPreviewLink(producto, originOverride);

  const lines = [
    '¡Hola Flower Flower! 🌹 Me interesa este arreglo del catálogo:',
    `• Código: ${producto.codigo}`,
    `• Nombre: ${producto.titulo}`,
    `• Categoría: ${categoryName}`,
    `• Precio / Tamaño: ${priceLine}`,
  ];

  if (activeExtras.length > 0) {
    lines.push('• Extras añadidos:');
    let extrasTotal = 0;
    for (const { extra, cantidad } of activeExtras) {
      const subtotal = Number(extra.precio) * cantidad;
      extrasTotal += subtotal;
      lines.push(
        `  - ${cantidad} × ${extra.nombre} (${formatPrice(extra.precio)} ${extra.unidad} = ${formatPrice(subtotal)})`
      );
    }
    lines.push(`• Total estimado: ${formatPrice(basePrice + extrasTotal)}`);
  }

  if (previewLink) {
    lines.push(`• Ver imagen del ramo: ${previewLink}`);
  }

  lines.push('¿Tienen disponibilidad para coordinar entrega o retiro?');

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * Builds a general WhatsApp inquiry link (Location, Footer, Custom Deco).
 */
export function buildGeneralWhatsAppUrl(
  message = '¡Hola Flower Flower! 🌹 Quisiera consultar sobre sus arreglos florales y disponibilidad.',
  whatsappNumber?: string | null
): string {
  const phone = sanitizeWhatsAppNumber(whatsappNumber);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
