import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const layout = readFileSync(new URL('./site-layout.module.css', import.meta.url), 'utf8');
const scene = readFileSync(new URL('./village-scene.module.css', import.meta.url), 'utf8');
const menu = readFileSync(new URL('./mobile-navigation-dialog.module.css', import.meta.url), 'utf8');
describe('village shell styles', () => {
  it('keeps the full-viewport map fixed while the document scrolls', () => {
    expect(scene).toMatch(/\.viewport\s*\{[^}]*position: fixed;[^}]*inset: 0;/s);
    expect(scene).toContain('width: max(100vw, 160dvh);');
    expect(layout).not.toMatch(/overflow-y:\s*auto/);
  });
  it('layers an interactive retro content window over a clickable map', () => {
    expect(layout).toMatch(/\.windowArea\s*\{[^}]*pointer-events: none;/s);
    expect(layout).toMatch(/\.mainContent\s*\{[^}]*width: min\(100%, 960px\);[^}]*pointer-events: auto;/s);
    expect(layout).toContain('width: min(100%, 460px);');
    expect(layout).not.toContain('.sidebarPanel');
  });
  it('keeps a single navigation trigger usable on all screens and its drawer scrollable', () => {
    expect(menu).toMatch(/\.mobileNavigationTrigger\s*\{[^}]*display: inline-flex;/s);
    expect(menu).toMatch(/\.mobileNavigationContent\s*\{[^}]*overflow-y: auto;[^}]*scrollbar-width: none;/s);
  });
});
