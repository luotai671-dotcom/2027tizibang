import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum([
      'recommendations',
      'brands',
      'guides',
      'network-tech',
      'clients',
      'troubleshooting',
    ]),
    categoryLabel: z.string(),
    primaryKeyword: z.string().optional(),
    searchIntent: z.string().optional(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    author: z.string().default('2027梯子榜研究组'),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    readingTime: z.string().optional(),
    diagram: z.string().optional(),
  }),
});

const brandReviews = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/brand-reviews' }),
  schema: z.object({
    brandSlug: z.string(),
    brandName: z.string(),
    rank: z.number(),
    title: z.string(),
    description: z.string(),
    primaryKeyword: z.string(),
    searchIntent: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    author: z.string().default('2027梯子榜研究组'),
    readingTime: z.string().optional(),
  }),
});

export const collections = {
  articles,
  brandReviews,
};
