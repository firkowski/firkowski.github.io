import { existsSync } from 'node:fs';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const asset = text
  .regex(/^\/(images|videos)\/[\w.-]+$/, 'Use /images/filename or /videos/filename')
  .refine(path => existsSync('public' + path), 'File missing in public/');
const image = asset.regex(/\.(webp|jpe?g|png|avif)$/i);
const common = {
  order: z.number().int(),
  draft: z.boolean().default(false),
};

const experience = defineCollection({
  loader: glob({ base: './content/experience', pattern: '*.md' }),
  schema: z.object({
    ...common,
    organization: text,
    position: text,
    dates: text,
    image: z.union([image, z.tuple([image, image, image])]),
    alt: text,
    credit: text,
    source: z.url(),
  }),
});

const projects = defineCollection({
  loader: glob({ base: './content/projects', pattern: '*.md' }),
  schema: z.object({
    ...common,
    title: text,
    discipline: text,
    year: z.number().int().min(1900).max(2100),
    featured: z.boolean().default(false),
    question: text.optional(),
    compact: z.boolean().default(false),
    context: text.optional(),
    demo: z.url().optional(),
    viewer: z.literal('hexumi').optional(),
    expanded: z.boolean().default(false),
    github: z.url().optional(),
    media: asset.regex(/\.(mp4|webm|webp|jpe?g|png|avif)$/i).optional(),
    poster: image.optional(),
    aspect: text.regex(/^\d+ \/ \d+$/).optional(),
    alt: text.optional(),
  }).refine(item => !item.media || item.alt, 'Add alt text to describe the media.'),
});

export const collections = { experience, projects };
