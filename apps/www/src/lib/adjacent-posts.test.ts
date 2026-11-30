import { describe, expect, it } from 'vitest';

import { getAdjacentPosts } from '@/lib/adjacent-posts';

const newestFirst = [
  { slug: 'c', title: 'C', publishedOn: '03-01-2026' },
  { slug: 'b', title: 'B', publishedOn: '02-01-2026' },
  { slug: 'a', title: 'A', publishedOn: '01-01-2026' },
];

describe('getAdjacentPosts', () => {
  it('returns the older post as prev and the newer post as next', () => {
    expect(getAdjacentPosts(newestFirst, 'b')).toEqual({
      prev: { slug: 'a', title: 'A', publishedOn: '01-01-2026' },
      next: { slug: 'c', title: 'C', publishedOn: '03-01-2026' },
    });
  });

  it('has no next for the newest post', () => {
    expect(getAdjacentPosts(newestFirst, 'c')).toEqual({
      prev: { slug: 'b', title: 'B', publishedOn: '02-01-2026' },
      next: null,
    });
  });

  it('has no prev for the oldest post', () => {
    expect(getAdjacentPosts(newestFirst, 'a')).toEqual({
      prev: null,
      next: { slug: 'b', title: 'B', publishedOn: '02-01-2026' },
    });
  });

  it('has neither for an unknown slug', () => {
    expect(getAdjacentPosts(newestFirst, 'missing')).toEqual({ prev: null, next: null });
  });
});
