import {
  getSiteUrl,
  SITE_AUTHOR_NAME,
  SITE_AUTHOR_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
} from './shared/config/site-config';
import { defineAstroPaperConfig } from './src/types/config';

export default defineAstroPaperConfig({
  site: {
    url: getSiteUrl().toString(),
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    author: SITE_AUTHOR_NAME,
    profile: SITE_AUTHOR_URL,
    lang: 'ko',
    timezone: 'Asia/Seoul',
    dir: 'ltr',
  },
  posts: {
    perPage: 4,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: true,
    showBackButton: true,
    editPost: { enabled: true, url: `${SITE_AUTHOR_URL}/blog/edit/main/` },
    search: 'pagefind',
    toc: true,
  },
  socials: [{ name: 'github', url: SITE_AUTHOR_URL, linkTitle: 'GitHub' }],
  shareLinks: [
    { name: 'whatsapp', url: 'https://wa.me/?text=' },
    { name: 'facebook', url: 'https://www.facebook.com/sharer.php?u=' },
    { name: 'x', url: 'https://x.com/intent/post?url=' },
    { name: 'telegram', url: 'https://t.me/share/url?url=' },
    { name: 'pinterest', url: 'https://pinterest.com/pin/create/button/?url=' },
    { name: 'mail', url: 'mailto:?subject=See%20this%20post&body=' },
  ],
});
