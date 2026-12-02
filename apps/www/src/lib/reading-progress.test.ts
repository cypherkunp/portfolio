import { describe, expect, it } from 'vitest';

import { getReadingPosition, getSectionFills } from '@/lib/reading-progress';

describe('getReadingPosition', () => {
  it('is 0 while the article top is still below the viewport top', () => {
    expect(
      getReadingPosition({ scrollY: 0, articleTop: 120, articleHeight: 3000, viewportHeight: 800 }),
    ).toBe(0);
  });

  it('is 1 once the article bottom reaches the viewport bottom', () => {
    expect(
      getReadingPosition({
        scrollY: 2320,
        articleTop: 120,
        articleHeight: 3000,
        viewportHeight: 800,
      }),
    ).toBe(1);
    expect(
      getReadingPosition({
        scrollY: 5000,
        articleTop: 120,
        articleHeight: 3000,
        viewportHeight: 800,
      }),
    ).toBe(1);
  });

  it('moves linearly between those two points', () => {
    expect(
      getReadingPosition({
        scrollY: 1220,
        articleTop: 120,
        articleHeight: 3000,
        viewportHeight: 800,
      }),
    ).toBe(0.5);
  });

  it('is 1 when the whole article fits in the viewport', () => {
    expect(
      getReadingPosition({ scrollY: 0, articleTop: 0, articleHeight: 600, viewportHeight: 800 }),
    ).toBe(1);
  });
});

describe('getSectionFills', () => {
  const starts = [0, 0.25, 0.5];

  it('fills nothing at the start and marks the first section current', () => {
    expect(getSectionFills(0, starts)).toEqual({ current: 0, fills: [0, 0, 0] });
  });

  it('fills read sections fully and the current one by how far into it you are', () => {
    expect(getSectionFills(0.375, starts)).toEqual({ current: 1, fills: [1, 0.5, 0] });
  });

  it('runs the last section to the end of the article', () => {
    expect(getSectionFills(0.75, starts)).toEqual({ current: 2, fills: [1, 1, 0.5] });
    expect(getSectionFills(1, starts)).toEqual({ current: 2, fills: [1, 1, 1] });
  });

  it('returns no fills without sections', () => {
    expect(getSectionFills(0.5, [])).toEqual({ current: -1, fills: [] });
  });
});
