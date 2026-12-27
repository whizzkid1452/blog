import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const layout = readFileSync(new URL('./site-layout.tsx', import.meta.url), 'utf8');
const search = readFileSync(new URL('../../../posts/ui/post-collection/post-search-view.tsx', import.meta.url), 'utf8');

describe('site navigation component sharing', () => {
  it('provides a direct search link and renders the shared search form only on the search page', () => {
    expect(layout).toContain('href="/search"');
    expect(layout).toContain('<ThemeToggle');
    expect(layout).not.toContain('<MobileNavigationDialog');
    expect(layout).not.toContain('<VillageScene');
    expect(layout).not.toContain('<SidebarSearchForm');
    expect(search).toContain('<SidebarSearchForm');
  });
});
