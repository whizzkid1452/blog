import type { Locale } from '@/shared/i18n/i18n';

export interface CommentMessages {
  authorLabel: string;
  authorPlaceholder: string;
  commentsTitle: string;
  contentLabel: string;
  contentPlaceholder: string;
  empty: string;
  loadError: string;
  loading: string;
  privacyNotice: string;
  retry: string;
  submit: string;
  submitError: string;
  submitting: string;
}

export const COMMENT_MESSAGES: Record<Locale, CommentMessages> = {
  ko: {
    authorLabel: 'Name',
    authorPlaceholder: 'Name',
    commentsTitle: 'Comments',
    contentLabel: 'Comment',
    contentPlaceholder: 'Share your thoughts.',
    empty: 'No comments yet. Be the first to comment.',
    loadError: 'Could not load comments.',
    loading: 'Loading comments…',
    privacyNotice: 'Your name and comment will be public.',
    retry: 'Try again',
    submit: 'Post Comment',
    submitError: 'Could not save your comment.',
    submitting: 'Posting…',
  },
};

export const COMMENT_DATE_FORMATTERS: Record<Locale, Intl.DateTimeFormat> = {
  ko: new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
};
