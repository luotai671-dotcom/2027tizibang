import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { SITE } from '@data/site';

export async function GET(context: APIContext) {
  const articles = (await getCollection('articles', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf()
  );

  return rss({
    title: `${SITE.title} (${SITE.englishTitle})`,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: articles.map((post) => ({
      title: post.data.title,
      pubDate: post.data.publishedAt,
      description: post.data.description,
      link: `/articles/${post.id}/`,
      categories: [post.data.categoryLabel, ...post.data.tags],
    })),
    customData: `<language>zh-cn</language>`,
  });
}
