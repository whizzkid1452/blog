import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const layout = readFileSync(new URL('./site-layout.tsx', import.meta.url), 'utf8');
const dialog = readFileSync(new URL('./mobile-navigation-dialog.tsx', import.meta.url), 'utf8');
describe('site navigation component sharing', () => {
  it('uses the original shared search, topics and profile navigation inside one responsive dialog', () => {
    expect(layout).toContain('<MobileNavigationDialog');
    expect(dialog).toContain('<SiteNavigationContent');
    expect(layout).not.toContain('<aside');
  });
});
