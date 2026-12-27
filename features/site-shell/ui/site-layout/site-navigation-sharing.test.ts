import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const layout = readFileSync(new URL('./site-layout.tsx', import.meta.url), 'utf8');
const dialog = readFileSync(new URL('./mobile-navigation-dialog.tsx', import.meta.url), 'utf8');
describe('site navigation component sharing', () => {
  it('uses the original shared search, topics and profile navigation inside one responsive dialog', () => {
    expect(layout).toContain('<MobileNavigationDialog');
    expect(dialog).toContain('<SiteNavigationContent');
    expect(dialog).toContain('<ThemeToggle');
    expect(layout).not.toContain('<ThemeToggle');
    expect(dialog).toContain('마을 이동');
    expect(dialog).toContain('글 목록 자세히 보기');
    expect(layout).not.toContain('<aside');
  });
});
