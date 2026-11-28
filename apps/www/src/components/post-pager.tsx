import { Section } from '@repo/ui/components/layout/section';
import { AppLink as Link } from '@repo/ui/lib/app-link';
import { cn } from '@repo/ui/lib/utils';
import { ArrowUpRight } from 'lucide-react';

import type { AdjacentPost, AdjacentPosts } from '@/lib/adjacent-posts';
import { formatDate } from '@/lib/format-date';
import {
  catalogArrowClassName,
  catalogRowClassName,
  catalogTitleClassName,
} from '@/components/catalog-row';

const TITLE = 'Keep reading';

export function PostPager({ prev, next }: AdjacentPosts) {
  if (!prev && !next) return null;

  return (
    <nav aria-label={TITLE}>
      <Section isLastSection title={TITLE}>
        {next && <PagerRow direction="next" post={next} />}
        {prev && <PagerRow direction="prev" post={prev} />}
      </Section>
    </nav>
  );
}

function PagerRow({ direction, post }: { direction: 'prev' | 'next'; post: AdjacentPost }) {
  return (
    <Link
      href={`/posts/${post.slug}`}
      rel={direction}
      className={cn(catalogRowClassName, 'items-start')}
    >
      <span className="w-10 shrink-0 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
        {direction}
      </span>
      <span className="shrink-0 text-sm leading-6 text-neutral-600 tabular-nums dark:text-neutral-400">
        {formatDate(post.publishedOn)}
      </span>
      <span className={cn('min-w-0', catalogTitleClassName)}>{post.title}</span>
      <ArrowUpRight className={catalogArrowClassName} />
    </Link>
  );
}
