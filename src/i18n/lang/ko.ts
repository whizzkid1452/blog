import type { UIStrings } from '../types';

// 본문은 한국어지만 화면 문구는 영어로 통일한다.
export default {
  nav: {
    home: 'Home',
    posts: 'Post',
    til: 'TIL',
    series: 'Series',
    tags: 'Tags',
    archives: 'Archives',
    search: 'Search',
  },
  post: {
    sharePostIntro: 'Share this post',
    sharePostOn: 'Share this post on {{platform}}',
    sharePostViaEmail: 'Share this post via email',
    backToTop: 'Back to Top',
    tableOfContents: 'Table of Contents',
    goBack: 'Go Back',
    editPage: 'Edit Page',
    previousPost: 'Previous Post',
    nextPost: 'Next Post',
  },
  pagination: {
    prev: 'Prev',
    next: 'Next',
    page: 'Page',
  },
  home: {
    featured: 'Featured',
    allPosts: 'All Posts',
  },
  footer: {
    copyright: 'Copyright',
    allRightsReserved: 'All rights reserved.',
  },
  pages: {
    tagTitle: 'Tag',

    tagsTitle: 'Tags',

    postsTitle: 'All Posts',

    archivesTitle: 'Archives',

    searchTitle: 'Search',
  },
  a11y: {
    skipToContent: 'Skip to content',
    skipTableOfContents: 'Skip table of contents',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    toggleTheme: 'Toggle light and dark mode',
    goToPreviousPage: 'Go to previous page',
    goToNextPage: 'Go to next page',
  },
  notFound: {
    title: 'Page not found',
    message: 'Page not found',
    goHome: 'Go Home',
  },
} satisfies UIStrings;
