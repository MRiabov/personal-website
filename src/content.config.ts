import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const pages = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/pages' }),
  schema: z.object({
    title: z.string().min(1),
    nav: z.string().min(1),
    eyebrow: z.string().min(1),
    description: z.string().optional(),
    summary: z.string().optional(),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    greeting: z.string().optional(),
    statement: z.string().optional(),
    avatar: z.string().optional(),
    avatarAlt: z.string().optional(),
    order: z.number().int().nonnegative(),
    kind: z.enum(['home', 'area', 'about']).default('area'),
  }),
});

export const collections = { pages };
