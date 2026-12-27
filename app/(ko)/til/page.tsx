import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { IS_TIL_BOARD_ENABLED } from '@/features/til/config/til-publication';
import { createAbsoluteUrl } from '@/shared/config/site-config';
import { getKoreanToday } from '@/features/til/model/study-entry';
import { getStudySummaries } from '@/features/til/server/study-repository';
import { StudyCalendar } from '@/features/til/ui/study-calendar';
import styles from '@/features/til/ui/study-pages.module.css';

export const metadata: Metadata = IS_TIL_BOARD_ENABLED
  ? {
      title: 'TIL · 개발 공부 일지',
      description: '프로젝트의 요구사항부터 고민과 선택, 결론까지 날짜별로 모은 개발 공부 일지입니다.',
      alternates: { canonical: createAbsoluteUrl('/til') },
    }
  : { robots: { index: false, follow: false } };

export default function TilPage() {
  if (!IS_TIL_BOARD_ENABLED) notFound();
  const entries = getStudySummaries();
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>TIL</h1>
      </header>
      <details className={styles.calendarDetails} id="study-calendar">
        <summary>달력으로 보기</summary>
        <StudyCalendar entries={entries} today={getKoreanToday()} title="날짜로 돌아보기" />
      </details>
      <section aria-label="모든 일지">
        <p className={styles.listHeading}>{entries.length}편</p>
        {entries.length === 0 ? (
          <p className={styles.description}>아직 공개된 공부 일지가 없습니다.</p>
        ) : (
          <ol className={styles.list}>
            {entries.map(entry => (
              <li key={entry.date}>
                <Link className={styles.entry} href={`/til/${entry.date}`}>
                  <time dateTime={entry.date}>{entry.date} · 한국 시간</time>
                  <h3>{entry.title}</h3>
                  <p>{entry.description}</p>
                  <ul className={styles.topics}>
                    {entry.topics.map(topic => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
