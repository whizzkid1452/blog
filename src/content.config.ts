import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'zod';
import { postFrontmatterSchema, type PostFrontmatter } from '@/features/posts/server/post-frontmatter-schema';
import { isStudyDate } from '@/features/til/model/study-entry';
import config from '@/config';

export const BLOG_PATH = 'content/posts';

// 글 원본의 frontmatter는 유지하고, AstroPaper 컴포넌트가 읽는 필드로 변환한다.
function toAstroPaperPost(frontmatter: PostFrontmatter) {
  return {
    ...frontmatter,
    description: frontmatter.description ?? '',
    draft: frontmatter.draft || frontmatter.visibility !== 'public',
    author: config.site.author,
    pubDatetime: new Date(frontmatter.publishedAt ?? `${frontmatter.date}T00:00:00+09:00`),
    ogImage: frontmatter.coverImage,
  };
}

const posts = defineCollection({
  loader: glob({ pattern: '*.md', base: `./${BLOG_PATH}` }),
  schema: postFrontmatterSchema.transform(toAstroPaperPost),
});

const til = defineCollection({
  loader: glob({ pattern: '*.md', base: './content/til' }),
  schema: z.object({
    date: z.preprocess(
      value => (value instanceof Date ? value.toISOString().slice(0, 10) : value),
      z.string().refine(isStudyDate, 'Expected a valid YYYY-MM-DD date')
    ),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    topics: z.array(z.string().trim().min(1)).min(1),
    draft: z.boolean().default(false),
    visibility: z.enum(['public', 'private']).default('public'),
  }),
});

export const collections = { posts, til };
