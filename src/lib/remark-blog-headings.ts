import type { Root } from 'mdast';
import {
  createMarkdownHeadingSlug,
  createUniqueMarkdownHeadingId,
  normalizeMarkdownHeadingTitle,
} from '../../features/posts/ui/post-view/markdown/markdown-heading-id';

interface MarkdownNode {
  type: string;
  depth?: number;
  lang?: string;
  value?: string;
  children?: MarkdownNode[];
  data?: { hProperties?: Record<string, string> };
}

function getText(node: MarkdownNode): string {
  return node.value ?? node.children?.map(getText).join('') ?? '';
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function remarkBlogHeadings() {
  return (tree: Root) => {
    const usedIdCounts = new Map<string, number>();

    function visit(node: MarkdownNode) {
      if (node.type === 'heading' && node.depth && node.depth >= 2 && node.depth <= 4) {
        const first = node.children?.[0];

        if (first?.type === 'text' && first.value) {
          first.value = first.value.replace(/^\[sort[1-3]\]\s+/, '');
        }

        const baseId = createMarkdownHeadingSlug(normalizeMarkdownHeadingTitle(getText(node))) ?? 'section';
        const id = createUniqueMarkdownHeadingId({ baseId, usedIdCounts });
        node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } };
      }

      if (node.type === 'code' && node.lang === 'mermaid' && node.value) {
        node.type = 'html';
        node.value = `<pre class="mermaid-source" data-mermaid>${escapeHtml(node.value)}</pre>`;
        delete node.lang;
      }

      node.children?.forEach(visit);
    }

    visit(tree as MarkdownNode);
  };
}
