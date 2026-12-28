import type { Element, Root } from 'hast';
import { getPublicImageSize } from '../../shared/server/public-image';

/** 본문 이미지를 지연 로드하고, 로드 전에 자리를 잡도록 원본 크기를 기록한다. */
export function rehypeLocalImages() {
  return (tree: Root) => {
    function visit(node: Element | Root) {
      if (node.type === 'element' && node.tagName === 'img' && typeof node.properties.src === 'string') {
        const size = getPublicImageSize(node.properties.src);

        node.properties = { loading: 'lazy', decoding: 'async', ...size, ...node.properties };
      }

      node.children.forEach(child => {
        if (child.type === 'element') visit(child);
      });
    }

    visit(tree);
  };
}
