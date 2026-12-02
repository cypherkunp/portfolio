import { createFileRoute } from '@tanstack/react-router';

import { isAppEnabled } from '@/lib/app-flags';
import { renditionFor } from '@/lib/photo-rendition';

export const Route = createFileRoute('/image')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!(await isAppEnabled('photos'))) return new Response(null, { status: 404 });

        const url = new URL(request.url);
        const rendition = await renditionFor({
          url: url.searchParams.get('url'),
          width: url.searchParams.get('w'),
        });
        if (!rendition) return new Response(null, { status: 404 });

        return new Response(new Uint8Array(rendition.bytes), {
          headers: {
            'Content-Type': rendition.contentType,
            'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
          },
        });
      },
    },
  },
});
