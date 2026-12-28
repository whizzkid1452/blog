import { getCollection, type CollectionEntry } from 'astro:content';
import { PostIndex } from '@/features/posts/model/post-index';
import { getSortedPosts } from '@/utils/getSortedPosts';

export async function getPublicPosts(): Promise<CollectionEntry<'posts'>[]> {
  return getSortedPosts(await getCollection('posts'));
}

/** 시리즈 순서와 관련 글처럼 AstroPaper에 없는 글 관계를 조회한다. */
export async function getPublicPostIndex(): Promise<PostIndex> {
  const posts = await getPublicPosts();

  return new PostIndex(posts.map(({ id, data, body }) => ({ ...data, slug: id, content: body ?? '' })));
}

export async function getPublicTil(): Promise<CollectionEntry<'til'>[]> {
  const entries = await getCollection('til');
  const misnamedEntry = entries.find(entry => entry.id !== entry.data.date);

  if (misnamedEntry != null) {
    throw new Error(`TIL filename must match its date: ${misnamedEntry.id}.md`);
  }

  return entries
    .filter(({ data }) => !data.draft && data.visibility === 'public')
    .sort((left, right) => right.data.date.localeCompare(left.data.date));
}
