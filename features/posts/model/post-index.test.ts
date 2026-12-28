import { describe, expect, it } from 'vitest';
import { PostIndex } from './post-index';
import type { Post } from './post';

describe('PostIndex', () => {
  it('does not expose draft or private posts through slug lookups', () => {
    const index = new PostIndex([
      createPost({ slug: 'public-post' }),
      createPost({ slug: 'draft-post', draft: true }),
      createPost({ slug: 'private-post', visibility: 'private' }),
    ]);

    expect(index.getPostBySlug('public-post')?.slug).toBe('public-post');
    expect(index.getPostBySlug('draft-post')).toBeNull();
    expect(index.getPostBySlug('private-post')).toBeNull();
  });

  it('returns related public posts by shared tag count, publish time, and slug', () => {
    const index = new PostIndex([
      createPost({ slug: 'current-post', date: '2026-07-05', tags: ['nextjs', 'seo'] }),
      createPost({ slug: 'same-tags-older', date: '2026-07-03', tags: ['nextjs', 'seo'] }),
      createPost({ slug: 'same-tags-newer', date: '2026-07-04', tags: ['nextjs', 'seo'] }),
      createPost({ slug: 'one-tag-newer', date: '2026-07-06', tags: ['nextjs'] }),
      createPost({ slug: 'one-tag-older', date: '2026-07-02', tags: ['seo'] }),
      createPost({ slug: 'unrelated-post', date: '2026-07-07', tags: ['deployment'] }),
      createPost({ slug: 'draft-post', date: '2026-07-08', tags: ['nextjs', 'seo'], draft: true }),
      createPost({ slug: 'private-post', date: '2026-07-08', tags: ['nextjs', 'seo'], visibility: 'private' }),
    ]);

    expect(
      index.getRelatedPostSummaries({ slug: 'current-post', tags: ['nextjs', 'seo'] }).map(post => post.slug)
    ).toEqual(['same-tags-newer', 'same-tags-older', 'one-tag-newer']);
  });

  it('groups series alphabetically and orders each series by its explicit order', () => {
    const index = new PostIndex([
      createPost({ slug: 'series-b-second', series: { name: 'Series B', order: 2 } }),
      createPost({ slug: 'standalone-post' }),
      createPost({ slug: 'series-a-first', series: { name: 'Series A', order: 1 } }),
      createPost({ slug: 'series-b-first', series: { name: 'Series B', order: 1 } }),
      createPost({ slug: 'series-a-draft', draft: true, series: { name: 'Series A', order: 2 } }),
    ]);

    expect(
      index.getSeries().map(series => ({
        name: series.name,
        postSlugs: series.posts.map(post => post.slug),
      }))
    ).toEqual([
      { name: 'Series A', postSlugs: ['series-a-first'] },
      { name: 'Series B', postSlugs: ['series-b-first', 'series-b-second'] },
    ]);
  });

  it('places curated series first while preserving each series post order', () => {
    const index = new PostIndex([
      createPost({
        slug: 'thumbnail-first',
        series: { name: '썸네일 생성 최적화', order: 1 },
      }),
      createPost({
        slug: 'electron-second',
        series: { name: 'Electron 멀티 윈도우 공유 데이터', order: 2 },
      }),
      createPost({
        slug: 'electron-first',
        series: { name: 'Electron 멀티 윈도우 공유 데이터', order: 1 },
      }),
      createPost({
        slug: 'daw-first',
        series: { name: 'TypeScript DAW 엔진 구현기', order: 1 },
      }),
      createPost({
        slug: 'browser-first',
        series: { name: '웹브라우저 멀티에디터 만들기', order: 1 },
      }),
      createPost({ slug: 'unranked-first', series: { name: '미분류 시리즈', order: 1 } }),
      createPost({
        slug: 'drag-first',
        series: { name: '드래그 최적화', order: 1 },
      }),
    ]);

    expect(
      index.getSeries().map(series => ({
        name: series.name,
        postSlugs: series.posts.map(post => post.slug),
      }))
    ).toEqual([
      {
        name: 'Electron 멀티 윈도우 공유 데이터',
        postSlugs: ['electron-first', 'electron-second'],
      },
      { name: 'TypeScript DAW 엔진 구현기', postSlugs: ['daw-first'] },
      { name: '웹브라우저 멀티에디터 만들기', postSlugs: ['browser-first'] },
      { name: '드래그 최적화', postSlugs: ['drag-first'] },
      { name: '썸네일 생성 최적화', postSlugs: ['thumbnail-first'] },
      { name: '미분류 시리즈', postSlugs: ['unranked-first'] },
    ]);
  });

  it('returns the previous and next public posts in explicit series order', () => {
    const index = new PostIndex([
      createPost({ slug: 'third-post', series: { name: 'Series', order: 3 } }),
      createPost({ slug: 'private-post', visibility: 'private', series: { name: 'Series', order: 4 } }),
      createPost({ slug: 'first-post', series: { name: 'Series', order: 1 } }),
      createPost({ slug: 'draft-post', draft: true, series: { name: 'Series', order: 5 } }),
      createPost({ slug: 'second-post', series: { name: 'Series', order: 2 } }),
    ]);

    expect(index.getSeriesPostNavigation({ slug: 'second-post', series: { name: 'Series', order: 2 } })).toEqual({
      previousPost: expect.objectContaining({ slug: 'first-post' }),
      nextPost: expect.objectContaining({ slug: 'third-post' }),
    });
  });

  it('omits unavailable series neighbors and standalone post navigation', () => {
    const index = new PostIndex([
      createPost({ slug: 'first-post', series: { name: 'Series', order: 1 } }),
      createPost({ slug: 'second-post', series: { name: 'Series', order: 2 } }),
    ]);

    expect(index.getSeriesPostNavigation({ slug: 'first-post', series: { name: 'Series', order: 1 } })).toEqual({
      nextPost: expect.objectContaining({ slug: 'second-post' }),
    });
    expect(index.getSeriesPostNavigation({ slug: 'standalone-post' })).toBeNull();
  });
});

function createPost(overrides: Partial<Post> = {}): Post {
  return {
    slug: 'post',
    title: 'Post title',
    description: 'Post description',
    date: '2026-07-01',
    tags: ['nextjs'],
    draft: false,
    visibility: 'public',
    content: 'Post content',
    ...overrides,
  };
}
