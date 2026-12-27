import type { Locale } from '@/shared/i18n/i18n';
import { SITE_NAME, SITE_DESCRIPTION } from '@/shared/config/site-config';
import type { PostSummary } from '../../model/post';
import type { ReactNode } from 'react';
import { PostCard } from '../post-card/post-card';
import styles from './post-list-view.module.css';

interface PostListViewProps {
  locale?: Locale;
  posts: PostSummary[];
  eyebrow?: string;
  title?: string;
  description?: string;
  headerVariant?: 'intro' | 'title' | 'none';
  emptyMessage?: string;
  headerActions?: ReactNode;
  beforePosts?: ReactNode;
}

export function PostListView({
  locale = 'ko',
  posts,
  eyebrow,
  title = SITE_NAME,
  description = SITE_DESCRIPTION,
  headerVariant = 'intro',
  emptyMessage = 'No posts published yet.',
  headerActions,
  beforePosts,
}: PostListViewProps) {
  return (
    <section className={styles.pageShell}>
      {headerVariant === 'intro' ? (
        <header className={styles.header}>
          {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.description}>{description}</p>
          {headerActions}
        </header>
      ) : headerVariant === 'title' ? (
        <h1 className={styles.title}>{title}</h1>
      ) : (
        <h1 className={styles.visuallyHidden}>{title}</h1>
      )}

      {beforePosts}

      {posts.length > 0 ? (
        <section id="post-archive" className={styles.postList} aria-label="개발 글">
          {posts.map(post => (
            <PostCard key={post.slug} locale={locale} post={post} compact />
          ))}
        </section>
      ) : (
        <p className={styles.emptyMessage}>{emptyMessage}</p>
      )}
    </section>
  );
}
