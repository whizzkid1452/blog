import type { APIRoute } from 'astro';
import { createCommentRouteHandlers } from '../../../../../features/comments/server/comment-route-handlers';
import { getSupabaseCommentRepository } from '../../../../../features/comments/server/supabase-comment-repository';
import { getPublicPostIndex } from '../../../../lib/content';

export const prerender = false;

const handleCommentRequest = (method: 'GET' | 'POST'): APIRoute => async ({ request, params }) => {
  const index = await getPublicPostIndex();
  const handlers = createCommentRouteHandlers({
    doesPostExist: postSlug => index.getPostBySlug(postSlug) != null,
    getCommentRepository: getSupabaseCommentRepository,
  });

  return handlers[method](request, { params: Promise.resolve({ slug: params.slug ?? '' }) });
};

export const GET = handleCommentRequest('GET');
export const POST = handleCommentRequest('POST');
