export const BOOKMARKS_SCHEMA =
  'Hand-edited. Add a collection (id, name, description) and bookmark `{ url }` objects. Run `pnpm --filter www bookmarks:fetch` to fill title and image. Fields you set are never overwritten. `chromeGuid` is owned by `bookmarks:sync`; leave it unless attaching.';
