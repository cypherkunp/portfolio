/**
 * Where the reader is in an article, as a fraction from 0 to 1.
 * 0: the article top is at or below the viewport top.
 * 1: the article bottom has reached the viewport bottom.
 */
export function getReadingPosition({
  scrollY,
  articleTop,
  articleHeight,
  viewportHeight,
}: ReadingGeometry): number {
  const scrollable = articleHeight - viewportHeight;
  if (scrollable <= 0) return 1;
  return clamp((scrollY - articleTop) / scrollable);
}

/**
 * Split a reading position across sections.
 * `starts` are each section's start as a fraction of the article, ascending, first at 0.
 * Read sections fill to 1, the current one by how far into it the reader is, the rest 0.
 */
export function getSectionFills(position: number, starts: readonly number[]): SectionFills {
  let current = -1;
  const fills = starts.map((start, index) => {
    const end = starts[index + 1] ?? 1;
    if (position >= start) current = index;
    return end > start ? clamp((position - start) / (end - start)) : 1;
  });
  return { current, fills };
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export interface ReadingGeometry {
  scrollY: number;
  articleTop: number;
  articleHeight: number;
  viewportHeight: number;
}

export interface SectionFills {
  /** Index of the section the reader is in, or -1 without sections. */
  current: number;
  fills: number[];
}
