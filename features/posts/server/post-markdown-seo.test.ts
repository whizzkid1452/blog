import { readFileSync, readdirSync } from 'node:fs';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { hasPublicImage } from '@/shared/server/public-image';
import { validateMarkdownSeo } from '../seo/markdown-seo';
import { postFrontmatterSchema } from './post-frontmatter-schema';

const POSTS_DIRECTORY = new URL('../../../content/posts/', import.meta.url);
const STATIC_ROUTES = ['/', '/posts', '/search', '/series', '/til'];

const publishedPosts = readdirSync(POSTS_DIRECTORY)
  .filter(fileName => fileName.endsWith('.md'))
  .map(fileName => {
    const { data, content } = matter(readFileSync(new URL(fileName, POSTS_DIRECTORY), 'utf8'));

    return { fileName, content, ...postFrontmatterSchema.parse(data) };
  })
  .filter(({ draft }) => !draft);

const internalRoutes = new Set([
  ...STATIC_ROUTES,
  ...publishedPosts.map(({ fileName }) => `/posts/${fileName.replace(/\.md$/, '')}`),
  ...publishedPosts.flatMap(({ tags }) => tags.map(tag => `/tags/${encodeURIComponent(tag)}`)),
]);

describe('published post Markdown', () => {
  it.each(publishedPosts)('links only to existing pages and images in $fileName', ({ fileName, content }) => {
    expect(() => validateMarkdownSeo({ fileName, content, internalRoutes, hasPublicImage })).not.toThrow();
  });
});
