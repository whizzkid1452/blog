'use client';

import type { PostSummary } from '@/features/posts/model/post';
import type { Locale } from '@/shared/i18n/i18n';
import { IS_TIL_BOARD_ENABLED } from '@/features/til/config/til-publication';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { getVillageDestinations } from '../../model/village-destinations';
import { ThemeToggle } from '../theme-toggle/theme-toggle';
import { MobileNavigationDialog } from './mobile-navigation-dialog';
import { resolveSiteHeaderTitle } from './site-header-title';
import { VillageScene } from './village-scene';
import { drawRabbit } from './village-rabbit';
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
  const [windowState, setWindowState] = useState({ pathname, open: true });
  const brandCanvas = useRef<HTMLCanvasElement>(null);
  const home = pathname === '/';
  const destinations = useMemo(() => getVillageDestinations(tags, IS_TIL_BOARD_ENABLED), [tags]);
  if (windowState.pathname !== pathname) setWindowState({ pathname, open: true });
  const windowOpen = windowState.pathname !== pathname || windowState.open;
  const title = home ? '최근 기록' : resolveSiteHeaderTitle({ locale, pathname, posts });
  const closeWindow = useCallback(() => {
    setWindowState({ pathname, open: false });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  const openWindow = useCallback(() => setWindowState({ pathname, open: true }), [pathname]);
  const onArrival = useCallback(
    (href: string) => {
      if (href === pathname) openWindow();
      else {
        router.push(href);
        // Also restore the panel for same-path hash or search navigation.
        if (href.split(/[?#]/)[0] === pathname) openWindow();
      }
    },
    [openWindow, pathname, router]
  );
  useEffect(() => {
    if (brandCanvas.current) drawRabbit(brandCanvas.current);
  }, []);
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
        document.querySelector<HTMLElement>('[aria-label="도트 마을, 방향키로 이동"]')?.focus({ preventScroll: true });
      }
    }
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [closeWindow, windowOpen]);

  return (
    <div className={styles.siteShell} data-home={home}>
      <VillageScene
        destinations={destinations}
        windowOpen={windowOpen}
        home={home}
        onWalkStart={closeWindow}
        onArrival={onArrival}
      />
      <header className={styles.topControls}>
        <Link className={styles.brand} href="/" onClick={home ? openWindow : undefined}>
          <canvas ref={brandCanvas} width={24} height={24} aria-hidden="true" />
          <span>
            <strong>앨리스의 토끼굴</strong>
            <small>ALICE IN SOUNDLAND</small>
          </span>
        </Link>
        <div className={styles.utilityControls}>
          {!windowOpen && (
            <button type="button" className={styles.utilityButton} onClick={openWindow} data-reopen-window>
              기록 열기
            </button>
          )}
          <MobileNavigationDialog
            locale={locale}
            githubProfileUrl={GITHUB_PROFILE_URL}
            resumeUrl={RESUME_URL}
            tags={tags}
            onNavigate={openWindow}
          />
          <ThemeToggle locale={locale} />
        </div>
      </header>
      <div className={styles.windowArea}>
        <main className={styles.mainContent} hidden={!windowOpen} data-village-window>
          <header className={styles.windowBar}>
            {!home && (
              <Link href="/" className={styles.windowButton} aria-label="홈으로">
                ‹
              </Link>
            )}
            <p title={title}>{title}</p>
            <button
              type="button"
              className={styles.windowButton}
              onClick={() => {
                closeWindow();
                document
                  .querySelector<HTMLElement>('[aria-label="도트 마을, 방향키로 이동"]')
                  ?.focus({ preventScroll: true });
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
