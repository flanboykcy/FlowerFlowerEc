import type { Producto } from '../types/catalog';

export type BudgetPresetId = 'all' | 'up_to_20' | '20_35' | '35_55' | 'over_55';

export interface BudgetPreset {
  id: BudgetPresetId;
  label: string;
  min: string;
  max: string;
}

export const BUDGET_PRESETS: readonly BudgetPreset[] = [
  { id: 'all', label: 'Todos', min: '', max: '' },
  { id: 'up_to_20', label: 'Hasta $20', min: '', max: '20' },
  { id: '20_35', label: '$20 – $35', min: '20', max: '35' },
  { id: '35_55', label: '$35 – $55', min: '35', max: '55' },
  { id: 'over_55', label: 'Más de $55', min: '55', max: '' },
] as const;

export function parseBudgetBound(raw: string): number | null {
  const cleaned = raw.trim().replace(',', '.');
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (Number.isNaN(num) || num < 0) return null;
  return num;
}

/**
 * Returns the matching preset ID if the current min/max strings correspond to a quick preset.
 */
export function detectMatchingBudgetPreset(
  minStr: string,
  maxStr: string
): BudgetPresetId | null {
  const cleanMin = minStr.trim();
  const cleanMax = maxStr.trim();
  const found = BUDGET_PRESETS.find(
    (p) => p.min === cleanMin && p.max === cleanMax
  );
  return found ? found.id : null;
}

/**
 * Checks whether at least one available size (P / M / G) of the bouquet falls inside
 * the requested [minPrice, maxPrice] budget range.
 */
export function productMatchesBudget(
  producto: Pick<Producto, 'precio' | 'precio_mediano' | 'precio_grande'>,
  minPrice: number | null,
  maxPrice: number | null
): boolean {
  if (minPrice === null && maxPrice === null) return true;

  // Guard if user accidentally enters min > max while typing: normalize order gracefully
  const effectiveMin =
    minPrice !== null && maxPrice !== null && minPrice > maxPrice
      ? maxPrice
      : minPrice;
  const effectiveMax =
    minPrice !== null && maxPrice !== null && minPrice > maxPrice
      ? minPrice
      : maxPrice;

  const prices: number[] = [Number(producto.precio)];
  if (
    producto.precio_mediano !== null &&
    producto.precio_mediano !== undefined
  ) {
    prices.push(Number(producto.precio_mediano));
  }
  if (
    producto.precio_grande !== null &&
    producto.precio_grande !== undefined
  ) {
    prices.push(Number(producto.precio_grande));
  }

  return prices.some((price) => {
    const meetsMin = effectiveMin === null || price >= effectiveMin;
    const meetsMax = effectiveMax === null || price <= effectiveMax;
    return meetsMin && meetsMax;
  });
}
