import type { CollectionEntry } from 'astro:content';
import { getFirstPostContentImage } from '@/features/posts/model/post-thumbnail';
import { hasPublicImage } from '@/shared/server/public-image';

/** 일지 본문의 첫 이미지(손글씨 노트)를 목록 썸네일의 원본으로 쓴다. */
export function getStudyThumbnailSource({ body }: CollectionEntry<'til'>): string | null {
  const image = getFirstPostContentImage(body ?? '');

  return image != null && hasPublicImage(image.src) ? image.src : null;
}

export function getStudyThumbnailPath(entry: CollectionEntry<'til'>): string | null {
  return getStudyThumbnailSource(entry) == null ? null : `/til/thumbnails/${entry.data.date}.webp`;
}
