import { z } from 'zod';

const POST_VISIBILITIES = ['public', 'private'] as const;

export const postVisibilitySchema = z.enum(POST_VISIBILITIES);

type PostVisibility = z.infer<typeof postVisibilitySchema>;

export interface PostSummary {
  slug: string;
  title: string;
  description?: string;
  date: string;
  publishedAt?: string;
  tags: string[];
  visibility: PostVisibility;
  coverImage?: string;
  coverAlt?: string;
  series?: SeriesMetadata;
  featured?: boolean;
}

interface SeriesMetadata {
  name: string;
  order: number;
}

export interface Post extends PostSummary {
  content: string;
  draft: boolean;
}
