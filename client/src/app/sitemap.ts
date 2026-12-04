import type { MetadataRoute } from 'next';
import type { FindAllCompanies200 } from '@/shared/api/generated/model';
import { publicPaths, locales } from '@/shared/i18n/routing';
import { siteOrigin } from '@/shared/i18n/metadata';
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [...publicPaths];
  const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  try {
    let page = 1;
    let totalPages = 1;
    do {
      const response = await fetch(
        api + '/api/v1/companies?limit=100&page=' + page,
        {
          next: { revalidate: 3600 },
          signal: AbortSignal.timeout(10000),
        },
      );
      if (!response.ok)
        throw new Error('Company sitemap fetch failed: ' + response.status);
      const result: FindAllCompanies200 = await response.json();
      for (const company of result.data?.data || [])
        paths.push('/company/' + company.id);
      totalPages = result.data?.totalPages || 1;
      page++;
    } while (page <= totalPages);
  } catch (error) {
    console.error(
      '[Sitemap] Company entries unavailable',
      error instanceof Error ? error.message : 'Unknown error',
    );
  }
  return [...new Set(paths)].flatMap((path) =>
    locales.map((locale) => ({
      url: siteOrigin + '/' + locale + (path === '/' ? '' : path),
      alternates: {
        languages: Object.fromEntries(
          locales.map((language) => [
            language,
            siteOrigin + '/' + language + (path === '/' ? '' : path),
          ]),
        ),
      },
    })),
  );
}
