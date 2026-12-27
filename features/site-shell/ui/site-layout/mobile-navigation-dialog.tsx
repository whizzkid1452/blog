'use client';

import type { Locale } from '@/shared/i18n/i18n';
import { getUiMessages } from '@/shared/i18n/i18n';
import * as Dialog from '@radix-ui/react-dialog';
import type { MouseEvent } from 'react';
import { useRef, useState } from 'react';
import type { VillageDestination } from '../../model/village-destinations';
import { ThemeToggle } from '../theme-toggle/theme-toggle';
import { SiteNavigationContent } from './site-navigation-content';
import styles from './mobile-navigation-dialog.module.css';
import accessibilityStyles from './visually-hidden.module.css';

interface MobileNavigationDialogProps {
  locale: Locale;
  githubProfileUrl: string;
  resumeUrl: string;
  tags: string[];
  destinations: VillageDestination[];
  compactLists: boolean;
  currentWindowLabel: string;
  onToggleCompact: () => void;
  onOpenWindow: () => void;
  onNavigate: (href: string) => void;
  onVisit: (destination: VillageDestination) => void;
  onMenuOpen: () => void;
  onReturnToVillage: () => void;
}

export function MobileNavigationDialog({
  locale,
  githubProfileUrl,
  resumeUrl,
  tags,
  destinations,
  compactLists,
  currentWindowLabel,
  onToggleCompact,
  onOpenWindow,
  onNavigate,
  onVisit,
  onMenuOpen,
  onReturnToVillage,
}: MobileNavigationDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const focusVillage = useRef(false);
  const messages = getUiMessages(locale);
  function changeOpen(open: boolean) {
    if (open) onMenuOpen();
    setIsOpen(open);
  }
  function closeAfterNavigation(event: MouseEvent<HTMLElement>) {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a');
    if (link !== null) {
      setIsOpen(false);
      const href = link.getAttribute('href');
      if (href?.startsWith('/') && !href.startsWith('//')) onNavigate(href);
    }
  }
  return (
    <Dialog.Root open={isOpen} onOpenChange={changeOpen}>
      <Dialog.Trigger
        className={styles.mobileNavigationTrigger}
        data-mobile-navigation-trigger="true"
        type="button"
        aria-label={messages.openBlogNavigationLabel}
        title={messages.menuLabel}
      >
        <svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true">
          <path
            d="M4 6h12M4 10h12M4 14h12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="square"
          />
        </svg>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.mobileNavigationOverlay} data-motion-overlay="backdrop" />
        <Dialog.Content
          className={styles.mobileNavigationContent}
          data-motion-overlay="left-drawer"
          onClickCapture={closeAfterNavigation}
          onCloseAutoFocus={event => {
            if (focusVillage.current) {
              event.preventDefault();
              focusVillage.current = false;
              onReturnToVillage();
            }
          }}
        >
          <header className={styles.mobileNavigationHeader}>
            <Dialog.Title className={styles.menuTitle}>앨리스의 토끼굴</Dialog.Title>
            <Dialog.Description className={accessibilityStyles.visuallyHidden}>
              {messages.blogNavigationDescription}
            </Dialog.Description>
            <ThemeToggle locale={locale} />
            <Dialog.Close
              className={styles.mobileNavigationCloseButton}
              data-motion="pressable"
              type="button"
              aria-label={messages.closeBlogNavigationLabel}
            >
              ×
            </Dialog.Close>
          </header>
          <div className={styles.mobileNavigationBody}>
            <button
              className={styles.menuAction}
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenWindow();
              }}
            >
              {currentWindowLabel} 열기
            </button>
            <details className={styles.exploreMenu}>
              <summary>마을 이동</summary>
              <div>
                {destinations.map(destination => (
                  <button
                    key={destination.id}
                    className={styles.menuAction}
                    type="button"
                    onClick={() => {
                      focusVillage.current = true;
                      setIsOpen(false);
                      onVisit(destination);
                    }}
                  >
                    {destination.label} <span aria-hidden="true">›</span>
                  </button>
                ))}
              </div>
              <p className={styles.walkInstruction}>돌길을 누르거나 방향키로 이동하세요.</p>
            </details>
            <label className={styles.listPreference}>
              <input type="checkbox" checked={!compactLists} onChange={onToggleCompact} />글 목록 자세히 보기
            </label>
            <SiteNavigationContent
              locale={locale}
              githubProfileUrl={githubProfileUrl}
              resumeUrl={resumeUrl}
              tags={tags}
            />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
