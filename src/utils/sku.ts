import type { Producto } from '../types/catalog';

/**
 * Normalizes a SKU code to uppercase trimmed format (e.g. "cum-001" -> "CUM-001").
 */
export function normalizeSkuCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

/**
 * Normalizes a category prefix to uppercase letters only (2-4 chars recommended).
 */
export function normalizePrefix(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4);
}

/**
 * Slugifies a Spanish category name into a URL-safe slug.
 */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Calculates the next sequential 3-digit SKU code for a given prefix (e.g., BOX -> BOX-002).
 * Guarantees uniqueness against all existing codes.
 */
export function generateNextSkuCode(
  prefix: string,
  existingProducts: Pick<Producto, 'codigo'>[]
): string {
  const cleanPrefix = normalizePrefix(prefix) || 'FLR';
  const existingSet = new Set(existingProducts.map((p) => normalizeSkuCode(p.codigo)));
  const regex = new RegExp(`^${cleanPrefix}-(\\d+)$`);

  let maxNum = 0;
  for (const code of existingSet) {
    const match = code.match(regex);
    if (match) {
      const n = parseInt(match[1], 10);
      if (!Number.isNaN(n) && n > maxNum) {
        maxNum = n;
      }
    }
  }

  let candidateNum = maxNum + 1;
  let candidate = `${cleanPrefix}-${String(candidateNum).padStart(3, '0')}`;
  while (existingSet.has(candidate)) {
    candidateNum += 1;
    candidate = `${cleanPrefix}-${String(candidateNum).padStart(3, '0')}`;
  }

  return candidate;
}

/**
 * Validates whether a SKU code is unique (excluding the current editing product ID if provided).
 */
export function isSkuCodeDuplicate(
  code: string,
  existingProducts: Pick<Producto, 'id' | 'codigo'>[],
  excludeProductId?: string
): boolean {
  const normalized = normalizeSkuCode(code);
  if (!normalized) return false;
  return existingProducts.some(
    (p) => p.id !== excludeProductId && normalizeSkuCode(p.codigo) === normalized
  );
}
