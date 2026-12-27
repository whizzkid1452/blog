import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import Home from './page';

vi.mock('@/features/posts/server/post-repository', () => ({
  getPostIndex: () => ({
    getPostSummaries: () =>
      Array.from({ length: 7 }, (_, index) => ({
        slug: `example-${index}`,
        title: `Post ${index}`,
        date: '2026-12-27',
        tags: ['react'],
        visibility: 'public',
      })),
  }),
}));

vi.mock('@/features/posts/seo/seo-metadata', () => ({
  createHomeMetadata: () => ({}),
}));

describe('minimal home', () => {
  it('renders the full public development archive without a game or intermediate screen', () => {
    const markup = renderToStaticMarkup(<Home />);

    expect(markup).toContain('개발 로그');
    expect(markup.match(/href="\/posts\/example-/g)).toHaveLength(7);
    expect(markup).not.toContain('soundland-village.webp');
    expect(markup).not.toContain('data-village-window');
  });
});
