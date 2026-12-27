import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { SiteLayout } from './site-layout';

const { currentPathname } = vi.hoisted(() => ({ currentPathname: { value: '/' } }));
vi.mock('next/navigation', () => ({ usePathname: () => currentPathname.value }));
vi.mock('@/features/til/config/til-publication', () => ({ IS_TIL_BOARD_ENABLED: true }));

describe('SiteLayout', () => {
  it('renders the homepage content immediately with only the essential navigation', () => {
    currentPathname.value = '/';
    const markup = renderToStaticMarkup(
      <SiteLayout locale="ko">
        <p>Content</p>
      </SiteLayout>
    );

    expect(markup).toContain('href="/"');
    expect(markup).toContain('href="/til"');
    expect(markup).toContain('href="/search"');
    expect(markup).toContain('data-theme-toggle="true"');
    expect(markup).toMatch(/<main[^>]*><p>Content<\/p><\/main>/);
    expect(markup).not.toContain('data-village-window');
    expect(markup).not.toContain('soundland-village.webp');
    expect(markup).not.toContain('마을 이동');
    expect(markup).not.toContain('href="/private-posts"');
    expect(markup).not.toContain('href="/series"');
    expect(markup).not.toContain('<aside');
  });

  it('keeps direct post URL content visible and lets readers return home', () => {
    currentPathname.value = '/posts/example';
    const markup = renderToStaticMarkup(
      <SiteLayout locale="ko">
        <article>Example post</article>
      </SiteLayout>
    );

    expect(markup).toContain('<article>Example post</article>');
    expect(markup).not.toMatch(/<main[^>]*hidden/);
    expect(markup).toContain('href="/"');
  });

  it('marks TIL and search as current when appropriate', () => {
    currentPathname.value = '/til/2026-12-27';
    const tiltMarkup = renderToStaticMarkup(<SiteLayout locale="ko">TIL entry</SiteLayout>);
    expect(tiltMarkup).toMatch(/<a[^>]*aria-current="page"[^>]*href="\/til"/);
    currentPathname.value = '/search';
    const searchMarkup = renderToStaticMarkup(<SiteLayout locale="ko">Search results</SiteLayout>);
    expect(searchMarkup).toMatch(/<a[^>]*aria-current="page"[^>]*href="\/search"/);
  });
});
