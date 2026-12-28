import { defineConfig, fontProviders, svgoOptimizer } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';
import { rehypeHeadingIds, unified } from '@astrojs/markdown-remark';
import { remarkBlogHeadings } from './src/lib/remark-blog-headings';
import { rehypeLocalImages } from './src/lib/rehype-local-images';
import { rehypeTableWrapper } from './src/utils/rehypeTableWrapper';
import config from './astro-paper.config';

export default defineConfig({
  site: config.site.url,
  output: 'static',
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  adapter: vercel(),
  redirects: { '/sitemap.xml': '/sitemap-index.xml' },
  integrations: [
    react(),
    sitemap({
      filter: page => !/\/(search|admin)\/?$/.test(page),
    }),
  ],
  i18n: {
    locales: ['ko'],
    defaultLocale: 'ko',
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkBlogHeadings],
      rehypePlugins: [rehypeHeadingIds, rehypeTableWrapper, rehypeLocalImages],
    }),
    shikiConfig: {
      themes: { light: 'min-light', dark: 'night-owl' },
      defaultColor: false,
      wrap: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  fonts: [
    {
      name: 'Google Sans Code',
      cssVariable: '--font-google-sans-code',
      provider: fontProviders.google(),
      // 이 글꼴에 없는 한글은 global.css에서 불러오는 Pretendard로 표시한다.
      fallbacks: ['Pretendard Variable', 'monospace'],
      optimizedFallbacks: false,
      weights: [300, 400, 500, 600, 700],
      styles: ['normal', 'italic'],
    },
  ],
  experimental: {
    svgOptimizer: svgoOptimizer(),
  },
});
