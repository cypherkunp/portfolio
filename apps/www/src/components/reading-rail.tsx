import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@repo/ui/lib/utils';

import { getReadingPosition, getSectionFills } from '@/lib/reading-progress';

const LABEL = 'On this page';
/** Posts with fewer headed sections than this get even, unlabeled ticks. */
const MIN_SECTIONS = 2;
const EVEN_TICKS = 8;

/**
 * Wraps a post body and pins a tick rail to the left gutter (lg and up).
 * One tick per section (title + each h2). Read sections turn yellow,
 * the current one fills as you go, the rest stay dim.
 */
export function ReadingRail({ children }: { children: ReactNode }) {
  const articleRef = useRef<HTMLElement>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [position, setPosition] = useState(0);
  const [fitsViewport, setFitsViewport] = useState(true);

  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;

    let frame = 0;

    function read() {
      if (!article) return;
      const rect = article.getBoundingClientRect();
      setPosition(
        getReadingPosition({
          scrollY: window.scrollY,
          articleTop: rect.top + window.scrollY,
          articleHeight: rect.height,
          viewportHeight: window.innerHeight,
        }),
      );
    }

    function measure() {
      if (!article) return;
      const rect = article.getBoundingClientRect();
      setFitsViewport(rect.height <= window.innerHeight);
      setSections(measureSections(article, rect));
      read();
    }

    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(read);
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(article);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, []);

  const isLabeled = sections.length >= MIN_SECTIONS;
  const ticks = isLabeled ? sections : EVEN_SECTIONS;
  const { current, fills } = getSectionFills(
    position,
    ticks.map(tick => tick.start),
  );

  return (
    <>
      <article ref={articleRef}>{children}</article>
      {!fitsViewport && (
        <aside
          aria-hidden={isLabeled ? undefined : true}
          className="fixed top-1/2 left-[max(1.5rem,calc(50vw-34rem))] z-10 hidden -translate-y-1/2 lg:block"
        >
          <nav aria-label={LABEL}>
            <ol className="flex flex-col">
              {ticks.map((tick, index) => (
                <li key={tick.id ?? index}>
                  <Tick tick={tick} fill={fills[index] ?? 0} isCurrent={index === current} />
                </li>
              ))}
            </ol>
          </nav>
        </aside>
      )}
    </>
  );
}

function Tick({ tick, fill, isCurrent }: { tick: Section; fill: number; isCurrent: boolean }) {
  const bar = (
    <span
      className={cn(
        'relative block h-0.5 w-3 overflow-hidden rounded-full bg-neutral-300 transition-colors duration-200 ease-out motion-reduce:transition-none dark:bg-neutral-700',
        isCurrent && 'bg-neutral-400 dark:bg-neutral-500',
        tick.id && 'group-hover:bg-neutral-400 dark:group-hover:bg-neutral-400',
      )}
    >
      <span
        className="absolute inset-0 origin-left bg-yellow-500/40"
        style={{ transform: `scaleX(${fill})` }}
      />
    </span>
  );

  if (!tick.id) return <span className="flex h-3 items-center">{bar}</span>;

  return (
    <a
      href={`#${tick.id}`}
      aria-current={isCurrent ? 'location' : undefined}
      className="group relative flex h-3 w-10 items-center outline-none"
    >
      {bar}
      <span
        className={cn(
          'pointer-events-none absolute top-1/2 left-8 max-w-56 -translate-y-1/2 truncate border border-neutral-200 bg-white px-2 py-1 text-xs whitespace-nowrap text-neutral-900 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none dark:border-neutral-800 dark:bg-[#0a0a0a] dark:text-neutral-100',
          'group-focus-visible:underline group-focus-visible:decoration-yellow-500 group-focus-visible:underline-offset-4',
        )}
      >
        {tick.label}
      </span>
    </a>
  );
}

function measureSections(article: HTMLElement, rect: DOMRect): Section[] {
  if (rect.height <= 0) return [];
  const headings = article.querySelectorAll<HTMLElement>('h1[id], h2[id]');

  return Array.from(headings, (heading, index) => ({
    id: heading.id,
    label: heading.textContent?.trim() ?? '',
    start: index === 0 ? 0 : (heading.getBoundingClientRect().top - rect.top) / rect.height,
  }));
}

const EVEN_SECTIONS: Section[] = Array.from({ length: EVEN_TICKS }, (_, index) => ({
  start: index / EVEN_TICKS,
}));

interface Section {
  id?: string;
  label?: string;
  start: number;
}
