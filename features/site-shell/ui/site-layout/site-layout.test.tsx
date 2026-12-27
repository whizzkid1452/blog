import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { SiteLayout } from './site-layout';
import { VillageHome } from './village-home';

const { currentPathname } = vi.hoisted(() => ({ currentPathname: { value: '/' } }));
vi.mock('next/navigation', () => ({ usePathname: () => currentPathname.value, useRouter: () => ({ push: vi.fn() }) }));

describe('SiteLayout', () => {
  it('starts with the unobstructed village, one accessible menu and a hidden record window', () => {
    currentPathname.value = '/';
    const markup = renderToStaticMarkup(
      <SiteLayout locale="ko" tags={['audio']} posts={[]}>
        <p>Content</p>
      </SiteLayout>
    );
    expect(markup).toContain('aria-label="블로그 메뉴 열기"');
    expect(markup).toContain('data-mobile-navigation-trigger="true"');
    expect(markup.match(/data-mobile-navigation-trigger="true"/g)).toHaveLength(1);
    expect(markup).not.toContain('data-theme-toggle="true"');
    expect(markup).toMatch(/<main[^>]*hidden=""[^>]*data-village-window="true"/);
    expect(markup).toContain('data-window-open="false"');
    expect(markup).toContain('data-compact-lists="true"');
    expect(markup).not.toContain('aria-label="마을 이동"');
    expect(markup).toContain('최근 기록');
    expect(markup).toContain('<p>Content</p>');
    expect(markup).toContain('soundland-village.webp');
    expect(markup).not.toContain('<aside');
  });
  it('keeps the actual post title and article content on direct URLs', () => {
    currentPathname.value = '/posts/example';
    const markup = renderToStaticMarkup(
      <SiteLayout
        locale="ko"
        tags={['react']}
        posts={[{ slug: 'example', title: 'Example post', date: '2026-07-16', tags: ['react'], visibility: 'public' }]}
      >
        <p>Content</p>
      </SiteLayout>
    );
    expect(markup).toContain('>Example post</p>');
    expect(markup).toMatch(/<main[^>]*data-village-window="true"/);
    expect(markup).not.toMatch(/<main[^>]*hidden=""/);
    expect(markup).toContain('data-window-open="true"');
    expect(markup).toContain('<p>Content</p>');
  });
  it('provides real hrefs for landmarks with no private-post links', () => {
    currentPathname.value = '/';
    const markup = renderToStaticMarkup(
      <SiteLayout locale="ko" tags={['audio']} posts={[]}>
        <p>Content</p>
      </SiteLayout>
    );
    expect(markup).toContain('href="/series"');
    expect(markup).toContain('href="/posts"');
    expect(markup).toContain('href="/tags/audio"');
    expect(markup).not.toContain('href="/private-posts"');
  });
  it('keeps the existing archive and calendar available on the compact home', () => {
    const posts = Array.from({ length: 7 }, (_, index) => ({
      slug: `example-${index}`,
      title: `Post ${index}`,
      date: '2026-07-16',
      tags: ['react'],
      visibility: 'public' as const,
    }));
    const markup = renderToStaticMarkup(<VillageHome posts={posts} calendar={<p>Original calendar</p>} />);
    expect(markup.match(/href="\/posts\/example-/g)).toHaveLength(5);
    expect(markup).toContain('href="/posts"');
    expect(markup).toContain('전체 글 보기 (7)');
    expect(markup).toContain('Original calendar');
  });
});
