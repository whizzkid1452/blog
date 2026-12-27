import type { APIRoute } from 'astro';
import rss from '@astrojs/rss';
import { getPublicPostIndex } from '../lib/content';
import { SITE_NAME, SITE_DESCRIPTION } from '../../shared/config/site-config';
import { getPostPublishedDateTime } from '../../features/posts/model/post-index';

export const GET: APIRoute = async ({ site }) =>
  rss({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    site: site!,
    items: (await getPublicPostIndex()).getPostSummaries().map(post => ({
      title: post.title,
      description: post.description ?? '',
      pubDate: new Date(getPostPublishedDateTime(post)),
      link: `/posts/${post.slug}`,
      categories: post.tags,
    })),
    customData: '<language>ko-kr</language>',
  });
