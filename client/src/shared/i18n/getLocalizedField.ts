import type { Locale } from './types';

/**
 * Resolves a localized property from an entity that has bilingual field pairs (e.g., nameEn / nameAr).
 * Falls back to the alternative language or the base field if the requested translation is missing or empty.
 *
 * Example:
 * getLocalizedField(category, 'name', 'ar') -> category.nameAr || category.nameEn || category.name || ""
 */
export function getLocalizedField<T extends Record<string, any>>(
  entity: T | null | undefined,
  baseField: string,
  locale: Locale,
): string {
  if (!entity) return '';

  const capitalized = baseField.charAt(0).toUpperCase() + baseField.slice(1);
  const arKey = `${baseField}Ar`;
  const enKey = `${baseField}En`;

  const primaryValue = locale === 'ar' ? entity[arKey] : entity[enKey];
  const fallbackValue = locale === 'ar' ? entity[enKey] : entity[arKey];

  if (typeof primaryValue === 'string' && primaryValue.trim().length > 0) {
    return primaryValue.trim();
  }

  if (typeof fallbackValue === 'string' && fallbackValue.trim().length > 0) {
    return fallbackValue.trim();
  }

  // Fallback to baseField if it exists (e.g. entity.name)
  if (
    typeof entity[baseField] === 'string' &&
    entity[baseField].trim().length > 0
  ) {
    return entity[baseField].trim();
  }

  return '';
}
