'use client';

import type { Locale } from '@/shared/i18n/i18n';
import { getUiMessages } from '@/shared/i18n/i18n';
import { SITE_NAME } from '@/shared/config/site-config';
import { IS_TIL_BOARD_ENABLED } from '@/features/til/config/til-publication';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { ThemeToggle } from '../theme-toggle/theme-toggle';
import styles from './site-layout.module.css';

interface SiteLayoutProps {
  children: ReactNode;
  locale: Locale;
}

export function SiteLayout({ children, locale }: SiteLayoutProps) {
  const pathname = usePathname();
  const messages = getUiMessages(locale);

  return (
    <div className={styles.siteShell}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label={`${SITE_NAME} - 글 목록`}>
          {SITE_NAME}
        </Link>
        <nav className={styles.navigation} aria-label={messages.primaryNavigationLabel}>
          {IS_TIL_BOARD_ENABLED && (
            <Link href="/til" aria-current={pathname === '/til' || pathname?.startsWith('/til/') ? 'page' : undefined}>
              TIL
            </Link>
          )}
          <Link href="/search" aria-current={pathname === '/search' ? 'page' : undefined}>
            검색
          </Link>
          <ThemeToggle locale={locale} />
        </nav>
      </header>
      <main className={styles.mainContent}>{children}</main>
      <footer className={styles.footer}>
        <a href="https://github.com/whizzkid1452" rel="noopener noreferrer">
          GitHub
        </a>
        <span aria-hidden="true">/</span>
        <Link href="/feed.xml">RSS</Link>
      </footer>
    </div>
  );
}
