/**
 * Returns the localized value of a bilingual field, falling back to the
 * other language when the preferred one is NULL **or empty**.
 *
 * @example
 *   getLocalizedField({ nameEn: 'Drill', nameAr: '' }, 'name', 'ar');
 *   // → 'Drill'  (Arabic is empty, so English is returned)
 */
export function getLocalizedField<T extends Record<string, unknown>>(
  entity: T,
  field: string,
  lang: 'en' | 'ar' = 'en',
): string {
  const enKey = `${field}En` as keyof T;
  const arKey = `${field}Ar` as keyof T;

  if (lang === 'ar') {
    const arValue = entity[arKey];
    if (typeof arValue === 'string' && arValue.trim() !== '') return arValue;
    return (entity[enKey] as string) ?? '';
  }

  const enValue = entity[enKey];
  if (typeof enValue === 'string' && enValue.trim() !== '') return enValue;
  return (entity[arKey] as string) ?? '';
}

/**
 * Builds a raw SQL expression that picks the locale-appropriate column,
 * falling back to the other locale when the preferred one is NULL or empty.
 *
 * Uses COALESCE(NULLIF(preferred, ''), fallback) so an empty string ""
 * is never treated as a valid translation.
 *
 * @param alias  - The query-builder alias (e.g. 'machine')
 * @param field  - The base field name without the En/Ar suffix (e.g. 'name')
 * @param lang   - The requested locale
 *
 * @example
 *   localizedColumnSql('machine', 'name', 'ar')
 *   -> "COALESCE(NULLIF(machine.\"nameAr\", ''), machine.\"nameEn\")"
 */
export function localizedColumnSql(
  alias: string,
  field: string,
  lang: 'en' | 'ar' = 'en',
): string {
  const enCol = `${alias}."${field}En"`;
  const arCol = `${alias}."${field}Ar"`;

  if (lang === 'ar') {
    return `COALESCE(NULLIF(${arCol}, ''), ${enCol})`;
  }
  return `COALESCE(NULLIF(${enCol}, ''), ${arCol})`;
}
