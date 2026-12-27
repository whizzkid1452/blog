import { VillageHome } from '@/features/site-shell/ui/site-layout/village-home';
import { getPostIndex } from '@/features/posts/server/post-repository';
import { createHomeMetadata } from '@/features/posts/seo/seo-metadata';
import type { Metadata } from 'next';
import { getStudyCalendarEntries } from '@/features/til/server/study-repository';
import { getKoreanToday } from '@/features/til/model/study-entry';
import { StudyCalendar } from '@/features/til/ui/study-calendar';

export const metadata: Metadata = createHomeMetadata();

export default function Home() {
  const posts = getPostIndex().getPostSummaries();

  return (
    <VillageHome
      posts={posts}
      calendar={
        <StudyCalendar
          entries={getStudyCalendarEntries()}
          today={getKoreanToday()}
          showMobileAgenda={false}
          linkToBoard
        />
      }
    />
  );
}
