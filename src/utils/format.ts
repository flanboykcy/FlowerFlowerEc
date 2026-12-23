import type { OpcionTamano, Producto } from '../types/catalog';

export function formatPrice(value: number | null | undefined): string {
  const num = Number(value ?? 0);
  return `$${num.toFixed(2)}`;
}

export function getProductSizeOptions(producto: Producto): OpcionTamano[] {
  const options: OpcionTamano[] = [];
  const hasMultiple =
    (producto.precio_mediano !== null && producto.precio_mediano !== undefined) ||
    (producto.precio_grande !== null && producto.precio_grande !== undefined);

  if (!hasMultiple) {
    return [{ clave: 'P', nombre: 'Único', precio: Number(producto.precio) }];
  }

  options.push({ clave: 'P', nombre: 'Pequeño', precio: Number(producto.precio) });

  if (producto.precio_mediano !== null && producto.precio_mediano !== undefined) {
    options.push({
      clave: 'M',
      nombre: 'Mediano',
      precio: Number(producto.precio_mediano),
    });
  }

  if (producto.precio_grande !== null && producto.precio_grande !== undefined) {
    options.push({
      clave: 'G',
      nombre: 'Grande',
      precio: Number(producto.precio_grande),
    });
  }

  return options;
}

export function hasMultipleSizes(producto: Producto): boolean {
  return getProductSizeOptions(producto).length > 1;
}

export function formatProductPriceRange(producto: Producto): string {
  const options = getProductSizeOptions(producto);
  if (options.length <= 1) {
    return formatPrice(producto.precio);
  }
  const prices = options.map((o) => o.precio);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (min === max) return formatPrice(min);
  return `${formatPrice(min)} – ${formatPrice(max)}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
