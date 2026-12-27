import Link from 'next/link';
import type { ReactNode } from 'react';
import type { PostSummary } from '@/features/posts/model/post';
import { SITE_NAME } from '@/shared/config/site-config';
import styles from './village-home.module.css';
import accessibilityStyles from './visually-hidden.module.css';

export function VillageHome({ posts, calendar }: { posts: PostSummary[]; calendar: ReactNode }) {
  return (
    <section>
      <h1 className={accessibilityStyles.visuallyHidden}>{SITE_NAME}</h1>
      <ul className={styles.records} aria-label="최근 기록">
        {posts.slice(0, 5).map(post => (
          <li key={post.slug}>
            <Link href={`/posts/${post.slug}`} className={styles.record}>
              <div>
                <div className={styles.meta}>
                  <span>{post.tags[0] ?? '기록'}</span>
                  <time dateTime={post.date}>{post.date}</time>
                </div>
                <h2>{post.title}</h2>
              </div>
              <span className={styles.arrow} aria-hidden="true">
                ›
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link className={styles.archive} href="/posts" id="post-archive">
        전체 글 보기 ({posts.length}) <span aria-hidden="true">›</span>
      </Link>
      <details className={styles.calendar} id="study-calendar">
        <summary>TIL · 공부 일지</summary>
        {calendar}
      </details>
    </section>
  );
}
