'use client';

import type { Locale } from '@/shared/i18n/i18n';
import { getUiMessages } from '@/shared/i18n/i18n';
import * as Dialog from '@radix-ui/react-dialog';
import type { MouseEvent } from 'react';
import { useState } from 'react';
import { SiteNavigationContent } from './site-navigation-content';
import styles from './mobile-navigation-dialog.module.css';
import accessibilityStyles from './visually-hidden.module.css';

interface MobileNavigationDialogProps {
  locale: Locale;
  githubProfileUrl: string;
  resumeUrl: string;
  tags: string[];
  onNavigate: () => void;
}

export function MobileNavigationDialog({
  locale,
  githubProfileUrl,
  resumeUrl,
  tags,
  onNavigate,
}: MobileNavigationDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const messages = getUiMessages(locale);

  const closeAfterNavigation = (event: MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.target.closest('a') !== null) {
      setIsOpen(false);
      onNavigate();
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Trigger
        className={styles.mobileNavigationTrigger}
        data-mobile-navigation-trigger="true"
        type="button"
        aria-label={messages.openBlogNavigationLabel}
      >
        <span aria-hidden="true">☰</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.mobileNavigationOverlay} data-motion-overlay="backdrop" />
        <Dialog.Content
          className={styles.mobileNavigationContent}
          data-motion-overlay="left-drawer"
          onClickCapture={closeAfterNavigation}
        >
          <header className={styles.mobileNavigationHeader}>
            <Dialog.Title className={accessibilityStyles.visuallyHidden}>{messages.blogNavigationLabel}</Dialog.Title>
            <Dialog.Description className={accessibilityStyles.visuallyHidden}>
              {messages.blogNavigationDescription}
            </Dialog.Description>
            <Dialog.Close
              className={styles.mobileNavigationCloseButton}
              data-motion="pressable"
              type="button"
              aria-label={messages.closeBlogNavigationLabel}
            >
              {messages.closeLabel}
            </Dialog.Close>
          </header>

          <div className={styles.mobileNavigationBody}>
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
