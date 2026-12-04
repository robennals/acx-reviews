import fs from 'fs';
import path from 'path';

/** A reviewer Scott has publicly credited, and the post that credits them. */
export interface PublicByline {
  name: string;
  source: string;
}

export type PublicBylines = Record<string, PublicByline>;

export const PUBLIC_BYLINES_PATH = path.join(process.cwd(), 'data/public-bylines.json');

export function loadPublicBylines(): PublicBylines {
  return JSON.parse(fs.readFileSync(PUBLIC_BYLINES_PATH, 'utf8'));
}

/** The reviewAuthor a review must have: its public byline, else 'Anonymous'. */
export function expectedReviewAuthor(slug: string, bylines: PublicBylines): string {
  return bylines[slug]?.name ?? 'Anonymous';
}

export interface BylineMismatch {
  contestId: string;
  slug: string;
  reviewAuthor: string;
  expected: string;
}

export function findBylineMismatches(
  reviews: Array<{ contestId: string; slug: string; reviewAuthor: string }>,
  bylines: PublicBylines,
): BylineMismatch[] {
  return reviews
    .map(r => ({ ...r, expected: expectedReviewAuthor(r.slug, bylines) }))
    .filter(r => r.reviewAuthor !== r.expected)
    .map(({ contestId, slug, reviewAuthor, expected }) => ({ contestId, slug, reviewAuthor, expected }));
}
