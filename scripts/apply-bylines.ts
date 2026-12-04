#!/usr/bin/env tsx
/**
 * Apply public bylines from data/public-bylines.json to review frontmatter.
 *
 * Reviews are anonymous by default. A review gets a real reviewAuthor only
 * once Scott has credited it publicly (the contest winners posts name the
 * winners, finalists, and honorable mentions). public-bylines.json records
 * each credited slug with the post that credits it; generate-index fails if
 * a review's reviewAuthor disagrees with it.
 *
 * Rewrites only the `reviewAuthor:` line, so the rest of the file is
 * untouched.
 *
 * Usage: pnpm exec tsx scripts/apply-bylines.ts
 */

import fs from 'fs';
import path from 'path';
import { loadPublicBylines } from './lib/public-bylines';

const REVIEWS_DIR = path.join(process.cwd(), 'data/reviews');

function main() {
  const bylines = loadPublicBylines();
  const remaining = new Set(Object.keys(bylines));
  let updated = 0;

  for (const contestId of fs.readdirSync(REVIEWS_DIR)) {
    const contestPath = path.join(REVIEWS_DIR, contestId);
    if (!fs.statSync(contestPath).isDirectory()) continue;

    for (const file of fs.readdirSync(contestPath).filter(f => f.endsWith('.md'))) {
      const slug = file.replace(/\.md$/, '');
      const byline = bylines[slug];
      if (!byline) continue;
      remaining.delete(slug);

      const filePath = path.join(contestPath, file);
      const before = fs.readFileSync(filePath, 'utf8');
      // JSON strings are valid YAML double-quoted scalars.
      const after = before.replace(/^reviewAuthor:.*$/m, `reviewAuthor: ${JSON.stringify(byline.name)}`);
      if (after === before) continue;
      fs.writeFileSync(filePath, after, 'utf8');
      updated++;
    }
  }

  console.log(`Updated ${updated} review(s) from ${Object.keys(bylines).length} public bylines.`);
  if (remaining.size > 0) {
    console.error(`❌ No review file for byline slug(s): ${[...remaining].join(', ')}`);
    process.exit(1);
  }
}

main();
