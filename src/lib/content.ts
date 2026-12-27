import { getCollection, type CollectionEntry } from 'astro:content';
import { PostIndex } from '../../features/posts/model/post-index';
import type { Post } from '../../features/posts/model/post';

export function isPublicEntry(entry: { data: { draft: boolean; visibility: string } }): boolean {
  return !entry.data.draft && entry.data.visibility === 'public';
}

export async function getPublicPosts() {
  return getCollection('posts', isPublicEntry);
}

export async function getPublicTil() {
  const entries = await getCollection('til', isPublicEntry);

  return entries.sort((left, right) => right.data.date.localeCompare(left.data.date));
}

export function toPost(entry: CollectionEntry<'posts'>): Post {
  return {
    ...entry.data,
    slug: entry.id,
    content: entry.body ?? '',
  };
}

export async function getPublicPostIndex(): Promise<PostIndex> {
  return new PostIndex((await getPublicPosts()).map(toPost));
}
