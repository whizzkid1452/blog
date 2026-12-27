import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const postCardStyles = readFileSync(new URL('./post-card.module.css', import.meta.url), 'utf8');

describe('post card style', () => {
  it('uses only horizontal separators for the card boundary', () => {
    const articleRule = getCssRule(postCardStyles, '.article');

    expect(articleRule).toContain('border: solid var(--color-border);');
    expect(articleRule).toContain('border-width: 1px 0;');
    expect(articleRule).not.toContain('border-radius');
  });

  it('keeps one separator between adjacent cards', () => {
    const adjacentArticleRule = getCssRule(postCardStyles, '.article + .article');

    expect(adjacentArticleRule).toContain('border-top-width: 0;');
  });

  it('does not add elevation when the post link is hovered', () => {
    expect(postCardStyles).not.toContain('.article:has(.postLink:hover)');
    expect(postCardStyles).not.toContain('box-shadow');
  });

  it('does not darken the post title when hovered', () => {
    expect(postCardStyles).not.toContain('.postLink:hover');
    expect(postCardStyles).not.toContain('color: var(--color-link-hover);');
  });

  it('does not underline metadata links when hovered', () => {
    const seriesLinkHoverRule = getCssRule(postCardStyles, '.seriesLink:hover');

    expect(seriesLinkHoverRule).not.toContain('text-decoration: underline;');
    expect(postCardStyles).not.toContain('.tagLink:hover');
  });
  it('defaults the village list to date and title while keeping detailed card styles', () => {
    expect(postCardStyles).toContain(":global([data-compact-lists='true']) .previewImageContainer");
    expect(postCardStyles).toContain(":global([data-compact-lists='true']) .tagList");
    expect(postCardStyles).toContain(":global([data-compact-lists='true']) .postDescription");
    expect(postCardStyles).toContain('display: none;');
  });
});

function getCssRule(styles: string, selector: string): string {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rule = styles.match(new RegExp(`${escapedSelector}\\s*{([^}]*)}`));

  expect(rule, `Missing CSS rule: ${selector}`).not.toBeNull();

  return rule?.[1] ?? '';
}
