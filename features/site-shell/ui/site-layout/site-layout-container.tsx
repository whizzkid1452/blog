import type { Locale } from '@/shared/i18n/i18n';
import type { ReactNode } from 'react';
import { SiteLayout } from './site-layout';

interface SiteLayoutContainerProps {
  children: ReactNode;
  locale: Locale;
}

export function SiteLayoutContainer({ children, locale }: SiteLayoutContainerProps) {
  return <SiteLayout locale={locale}>{children}</SiteLayout>;
}
