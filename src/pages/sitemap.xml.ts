import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import categoriesData from '@data/categories.json';
import servicesData from '@data/services.json';
import { HOME_MODULES } from '@data/homeModules';
import { SITE } from '@data/site';
import type { ServiceBrand } from '@data/types';

export async function GET(context: APIContext) {
  const baseUrl = (context.site?.toString() || SITE.url).replace(/\/$/, '');
  const nowIso = new Date().toISOString();

  const brands = (servicesData.brands || []) as ServiceBrand[];
  const staticPaths = [
    '/',
    ...categoriesData.categories.map((c) => c.href),
    ...HOME_MODULES.map((m) => `/topics/${m.anchor}/`),
    '/disclaimer/',
    '/privacy/',
    '/faq/ladder-recommendation/',
    '/brands/template/',
    ...brands.map((b) => `/brands/${b.slug}/`),
  ];

  const articles = await getCollection('articles', ({ data }) => !data.draft);

  const urlEntries = [
    ...staticPaths.map((p) => ({
      loc: `${baseUrl}${p}`,
      lastmod: nowIso,
      changefreq: p === '/' ? 'daily' : 'weekly',
      priority: p === '/' ? '1.0' : '0.8',
    })),
    ...articles.map((post) => ({
      loc: `${baseUrl}/articles/${post.id}/`,
      lastmod: (post.data.updatedAt ?? post.data.publishedAt).toISOString(),
      changefreq: 'monthly',
      priority: '0.7',
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
