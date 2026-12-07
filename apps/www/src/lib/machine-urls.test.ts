import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  flagsDiscovery,
  legacyRedirect,
  robotsDocument,
  securityHeaders,
  sitemapDocument,
} from '@/lib/machine-urls';

const flagValues: Record<string, boolean> = {};

// eslint-disable-next-line no-restricted-syntax -- @/lib/flag wraps the flags SDK boundary
vi.mock('@/lib/flag', () => ({
  flag: (opts: { key: string }) => Object.assign(async () => flagValues[opts.key] ?? false, opts),
}));

vi.mock('@flags-sdk/vercel', () => ({
  vercelAdapter: () => ({}),
  getProviderData: async () => {
    throw new Error('FLAGS datafile unavailable');
  },
}));

const ALL_ON = {
  'feature-app-music': true,
  'feature-app-inspirations': true,
  'feature-app-bookmarks': true,
  'feature-app-photos': true,
};

beforeEach(() => {
  for (const key of Object.keys(flagValues)) delete flagValues[key];
  Object.assign(flagValues, ALL_ON);
});

describe('flagsDiscovery', () => {
  it('lists the catalog flag keys', async () => {
    const payload = await flagsDiscovery();

    expect(Object.keys(payload.definitions).sort()).toEqual([
      'feature-app-bookmarks',
      'feature-app-inspirations',
      'feature-app-music',
      'feature-app-photos',
      'feature-apps-support',
    ]);
  });
});

describe('sitemapDocument', () => {
  it('lists public pages, posts, and collections, and omits a flagged-off app', async () => {
    flagValues['feature-app-music'] = false;

    const xml = await sitemapDocument();

    expect(xml).toContain('<loc>https://www.devvrat.cc</loc>');
    expect(xml).toContain('<loc>https://www.devvrat.cc/about</loc>');
    expect(xml).toContain('<loc>https://www.devvrat.cc/posts</loc>');
    expect(xml).toContain('<loc>https://www.devvrat.cc/inspirations</loc>');
    expect(xml).toContain('<loc>https://www.devvrat.cc/bookmarks</loc>');
    expect(xml).toContain('<loc>https://www.devvrat.cc/bookmarks/reading-list</loc>');
    expect(xml).toContain('<loc>https://www.devvrat.cc/posts/hello-world</loc>');
    expect(xml).toContain('<lastmod>2025-01-01</lastmod>');
    expect(xml).not.toContain('https://www.devvrat.cc/music');
  });
});

describe('securityHeaders', () => {
  it('sends nosniff, DENY, and strict-origin-when-cross-origin', () => {
    expect(securityHeaders()).toEqual([
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ]);
  });
});

describe('legacyRedirect', () => {
  it('sends /connect to https://devvrat.uk with status 308', () => {
    expect(legacyRedirect('/connect')).toEqual({
      status: 308,
      location: 'https://devvrat.uk',
    });
  });

  it('sends /contacts to https://devvrat.uk with status 308', () => {
    expect(legacyRedirect('/contacts')).toEqual({
      status: 308,
      location: 'https://devvrat.uk',
    });
  });

  it('returns null for any other path', () => {
    expect(legacyRedirect('/about')).toBeNull();
    expect(legacyRedirect('/connect/extra')).toBeNull();
    expect(legacyRedirect('')).toBeNull();
  });
});

describe('robotsDocument', () => {
  it('allows /, disallows /api/, and points at the sitemap', () => {
    expect(robotsDocument()).toBe(`User-Agent: *
Allow: /
Disallow: /api/

Host: https://www.devvrat.cc
Sitemap: https://www.devvrat.cc/sitemap.xml
`);
  });
});
