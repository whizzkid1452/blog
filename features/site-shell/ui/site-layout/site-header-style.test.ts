import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const layout = readFileSync(new URL('./site-layout.module.css', import.meta.url), 'utf8');

describe('minimal development blog layout', () => {
  it('uses a centered document flow with no overlay or fixed content window', () => {
    expect(layout).toContain('margin-inline: auto;');
    expect(layout).toContain('width: min(100%, var(--site-width));');
    expect(layout).not.toContain('position: fixed');
    expect(layout).not.toContain('pointer-events: none');
    expect(layout).not.toContain('box-shadow');
    expect(layout).not.toContain('.windowArea');
  });

  it('keeps the navigation responsive and links accessible', () => {
    expect(layout).toContain('@media (max-width: 480px)');
    expect(layout).toContain('min-height: 44px');
    expect(layout).toMatch(/\.navigation\s*\{[^}]*display: flex;/);
  });
});
