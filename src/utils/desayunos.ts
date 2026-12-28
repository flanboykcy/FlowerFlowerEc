import type { Categoria } from '../types/catalog';

export const GENEROS_DESAYUNO = ['Para Caballeros', 'Para Damas'] as const;

export type GeneroDesayuno = (typeof GENEROS_DESAYUNO)[number];

/**
 * Detects whether a category corresponds to "Desayunos Personalizados"
 * (accent-insensitive & case-insensitive match on nombre or slug).
 */
export function isDesayunosCategory(
  categoria?: Pick<Categoria, 'nombre' | 'slug'> | null
): boolean {
  if (!categoria) return false;
  const normalized = `${categoria.nombre ?? ''} ${categoria.slug ?? ''}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return normalized.includes('desayuno');
}

/**
 * Normalizes gender values stored in `productos.tipo_flor` for Desayunos Personalizados,
 * accepting both primary labels ("Para Caballeros" / "Para Damas") and synonyms
 * ("Para Varones" / "Para Mujeres").
 */
export function normalizeDesayunoGenero(
  raw?: string | null
): GeneroDesayuno | null {
  if (!raw) return null;
  const normalized = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  if (
    normalized.includes('caballero') ||
    normalized.includes('varon') ||
    normalized.includes('hombre') ||
    normalized === 'para el'
  ) {
    return 'Para Caballeros';
  }

  if (
    normalized.includes('dama') ||
    normalized.includes('mujer') ||
    normalized === 'para ella'
  ) {
    return 'Para Damas';
  }

  return null;
}

/**
 * Returns the clean display sub-label for a product card, modal, or admin row:
 * - For Desayunos Personalizados: returns "Para Caballeros" / "Para Damas" (never a flower name).
 * - For floral categories: returns the flower type.
 */
export function getProductSubLabel(
  tipoFlor: string | null | undefined,
  categoria?: Pick<Categoria, 'nombre' | 'slug'> | null
): string {
  if (isDesayunosCategory(categoria)) {
    return normalizeDesayunoGenero(tipoFlor) ?? 'Personalizado';
  }
  return tipoFlor?.trim() || 'Rosas';
}
