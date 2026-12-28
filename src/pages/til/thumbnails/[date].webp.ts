import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { getPublicTil } from '@/lib/content';
import { getStudyThumbnailSource } from '@/lib/study-thumbnail';

const THUMBNAIL_SIZE = { width: 240, height: 168 };

export const getStaticPaths = (async () => {
  const entries = await getPublicTil();

  return entries.flatMap(entry => {
    const source = getStudyThumbnailSource(entry);

    return source == null ? [] : [{ params: { date: entry.data.date }, props: { source } }];
  });
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ source: string }> = async ({ props }) => {
  const thumbnail = await sharp(path.join(process.cwd(), 'public', props.source))
    .rotate()
    .resize(THUMBNAIL_SIZE)
    .webp()
    .toBuffer();

  return new Response(new Uint8Array(thumbnail), { headers: { 'Content-Type': 'image/webp' } });
};
