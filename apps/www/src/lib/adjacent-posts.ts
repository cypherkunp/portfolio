export interface AdjacentPost {
  slug: string;
  title: string;
  publishedOn: string;
}

export interface AdjacentPosts {
  prev: AdjacentPost | null;
  next: AdjacentPost | null;
}

/** `posts` is newest-first. Prev is the older neighbour, next is the newer one. */
export function getAdjacentPosts(posts: AdjacentPost[], slug: string): AdjacentPosts {
  const index = posts.findIndex(post => post.slug === slug);
  if (index === -1) return { prev: null, next: null };

  return {
    prev: posts[index + 1] ?? null,
    next: posts[index - 1] ?? null,
  };
}
