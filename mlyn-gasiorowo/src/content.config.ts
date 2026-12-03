import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const galleryItem = z.object({ src: z.string(), alt: z.string().optional().default('') });

const posts = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string().optional(),
    excerpt: z.string().optional(),
    date: z.coerce.date(),
    modified: z.coerce.date().optional(),
    categories: z.array(z.string()).default(['blog']),
    tags: z.array(z.string()).default([]),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    sticky: z.boolean().optional(),
    draft: z.boolean().optional(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string().optional(),
    lead: z.string().optional(),
    hero: z.string().optional(),
    heroAlt: z.string().optional(),
    gallery: z.array(galleryItem).default([]),
    noindex: z.boolean().optional(),
    // pola używane na stronie głównej
    facilities: z.array(z.string()).optional(),
    tiles: z.array(z.object({ title: z.string(), href: z.string(), image: z.string(), text: z.string().optional() })).optional(),
    features: z.array(z.object({ title: z.string(), text: z.string() })).optional(),
  }),
});

export const collections = { posts, pages };
