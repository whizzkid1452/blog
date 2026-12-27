'use client';

import type { PostSummary } from '@/features/posts/model/post';
import type { Locale } from '@/shared/i18n/i18n';
import { IS_TIL_BOARD_ENABLED } from '@/features/til/config/til-publication';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { getVillageDestinations, type VillageDestination } from '../../model/village-destinations';
import { MobileNavigationDialog } from './mobile-navigation-dialog';
import { resolveSiteHeaderTitle } from './site-header-title';
import { VillageScene, type VillageSceneHandle } from './village-scene';
import styles from './site-layout.module.css';

interface SiteLayoutProps {
  children: ReactNode;
  locale: Locale;
  tags: string[];
  posts: PostSummary[];
}

const GITHUB_PROFILE_URL = 'https://github.com/whizzkid1452';
const RESUME_URL = 'https://elderly-mosquito-87f.notion.site/Front-End-Engineer-3e473b56612a817da9d4f8ec18e9e537';

export function SiteLayout({ children, locale, tags, posts }: SiteLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const home = pathname === '/';
  const [windowState, setWindowState] = useState({ pathname, open: !home, pendingHome: false });
  const [compactLists, setCompactLists] = useState(true);
  const scene = useRef<VillageSceneHandle>(null);
  const destinations = useMemo(() => getVillageDestinations(tags, IS_TIL_BOARD_ENABLED), [tags]);
  const windowOpen = windowState.pathname === pathname ? windowState.open : !home || windowState.pendingHome;
  if (windowState.pathname !== pathname) setWindowState({ pathname, open: windowOpen, pendingHome: false });
  const title = home ? '최근 기록' : resolveSiteHeaderTitle({ locale, pathname, posts });
  const closeWindow = useCallback(() => {
    setWindowState({ pathname, open: false, pendingHome: false });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  const openWindow = useCallback(() => setWindowState({ pathname, open: true, pendingHome: false }), [pathname]);
  const onArrival = useCallback(
    (href: string) => {
      const targetPath = href.split(/[?#]/)[0];
      if (targetPath === pathname) {
        openWindow();
        if (href !== pathname) router.push(href);
      } else {
        if (targetPath === '/') setWindowState({ pathname, open: false, pendingHome: true });
        router.push(href);
      }
    },
    [openWindow, pathname, router]
  );
  const onVisit = useCallback(
    (destination: VillageDestination) => {
      if (!scene.current?.visit(destination)) onArrival(destination.href);
    },
    [onArrival]
  );

  // A bookmarked home section still opens its content, even though the default
  // landing experience is now an unobstructed village.
  useEffect(() => {
    if (!home) return;
    function revealHash() {
      const hash = window.location.hash;
      if (hash === '#post-archive' || hash === '#study-calendar') {
        openWindow();
        if (hash === '#study-calendar') {
          const calendar = document.getElementById('study-calendar');
          if (calendar instanceof HTMLDetailsElement) calendar.open = true;
        }
      }
    }
    revealHash();
    window.addEventListener('hashchange', revealHash);
    return () => window.removeEventListener('hashchange', revealHash);
  }, [home, openWindow]);

  // Escape never interferes with a Radix or image viewer dialog.
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (
        event.key === 'Escape' &&
        !event.defaultPrevented &&
        !document.querySelector('[role="dialog"]') &&
        windowOpen
      ) {
        closeWindow();
        scene.current?.focus();
      }
    }
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [closeWindow, windowOpen]);

  return (
    <div className={styles.siteShell} data-home={home} data-compact-lists={compactLists}>
      <VillageScene
        ref={scene}
        destinations={destinations}
        windowOpen={windowOpen}
        home={home}
        onWalkStart={closeWindow}
        onArrival={onArrival}
      />
      <header className={styles.topControls}>
        <MobileNavigationDialog
          locale={locale}
          githubProfileUrl={GITHUB_PROFILE_URL}
          resumeUrl={RESUME_URL}
          tags={tags}
          destinations={destinations}
          compactLists={compactLists}
          currentWindowLabel={home ? '최근 기록' : '현재 기록'}
          onToggleCompact={() => setCompactLists(value => !value)}
          onOpenWindow={openWindow}
          onNavigate={href => {
            if (href === '/') closeWindow();
            else if (href.split(/[?#]/)[0] === pathname) openWindow();
          }}
          onVisit={onVisit}
          onMenuOpen={() => scene.current?.cancel()}
          onReturnToVillage={() => scene.current?.focus()}
        />
      </header>
      <div className={styles.windowArea}>
        <main className={styles.mainContent} hidden={!windowOpen} data-village-window>
          <header className={styles.windowBar}>
            {!home && (
              <Link href="/" className={styles.windowButton} aria-label="마을로 돌아가기">
                ‹
              </Link>
            )}
            <p title={title}>{title}</p>
            <button
              type="button"
              className={styles.windowButton}
              onClick={() => {
                closeWindow();
                scene.current?.focus();
              }}
              aria-label="창 닫기"
            >
              ×
            </button>
          </header>
          <div className={styles.windowBody}>{children}</div>
        </main>
      </div>
    </div>
  );
}
