import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'zod';
import { postFrontmatterSchema } from '../features/posts/server/post-frontmatter-schema';
import { isStudyDate } from '../features/til/model/study-entry';

const posts = defineCollection({
  loader: glob({ base: './content/posts', pattern: '*.md' }),
  schema: postFrontmatterSchema,
});

export const tilFrontmatterSchema = z.object({
  date: z.preprocess(value => value instanceof Date ? value.toISOString().slice(0, 10) : value, z.string().refine(isStudyDate, 'Expected a valid YYYY-MM-DD date')),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  topics: z.array(z.string().trim().min(1)).min(1),
  draft: z.boolean().default(false),
  visibility: z.enum(['public', 'private']).default('public'),
});

const til = defineCollection({
  loader: glob({ base: './content/til', pattern: '*.md' }),
  schema: tilFrontmatterSchema,
});

export const collections = { posts, til };
