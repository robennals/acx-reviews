import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findBylineMismatches } from './public-bylines';

const bylines = { credited: { name: 'Jane Doe', source: 'https://example.com/winners' } };

test('accepts anonymous uncredited reviews and credited reviews with their byline', () => {
  assert.deepEqual(
    findBylineMismatches(
      [
        { contestId: 'c', slug: 'uncredited', reviewAuthor: 'Anonymous' },
        { contestId: 'c', slug: 'credited', reviewAuthor: 'Jane Doe' },
      ],
      bylines,
    ),
    [],
  );
});

test('flags a real name on an uncredited review (a leak from an un-anonymized fetch)', () => {
  assert.deepEqual(
    findBylineMismatches([{ contestId: 'c', slug: 'uncredited', reviewAuthor: 'Leaked Name' }], bylines),
    [{ contestId: 'c', slug: 'uncredited', reviewAuthor: 'Leaked Name', expected: 'Anonymous' }],
  );
});

test('flags a credited review that a re-fetch reset to Anonymous', () => {
  assert.deepEqual(
    findBylineMismatches([{ contestId: 'c', slug: 'credited', reviewAuthor: 'Anonymous' }], bylines),
    [{ contestId: 'c', slug: 'credited', reviewAuthor: 'Anonymous', expected: 'Jane Doe' }],
  );
});
