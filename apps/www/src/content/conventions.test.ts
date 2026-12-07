import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const repo = path.resolve(__dirname, '../../../..');
const postsDir = path.join(repo, 'apps/www/src/content/posts');
const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function directories(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .flatMap(entry => [entry.name, ...directories(path.join(dir, entry.name))]);
}

describe('posts', () => {
  const files = readdirSync(postsDir).filter(name => name.endsWith('.mdx'));

  it.each(files)('%s has a kebab-case slug and an H1 that matches its title', file => {
    const source = readFileSync(path.join(postsDir, file), 'utf8');
    const title = source.match(/^title:\s*(['"]?)(.*)\1\s*$/m)?.[2];
    const h1 = source.match(/^# (.*)$/m)?.[1];

    expect(file.replace(/\.mdx$/, '')).toMatch(kebab);
    expect(h1).toBe(title);
  });

  // Agents without the blog skill fenced copyable commands in 4 of 6 eval runs.
  it.each(files)('%s puts a lone shell command in Terminal', file => {
    const source = readFileSync(path.join(postsDir, file), 'utf8');

    expect(source.match(/^```(?:sh|bash|shell)\n[^\n]*\n```/gm) ?? []).toEqual([]);
  });
});

describe('source directories', () => {
  // TanStack route escapes like `[.]well-known` are allowed.
  const names = ['apps/www/src', 'packages/ui/src'].flatMap(dir => directories(path.join(repo, dir)));

  it.each(names)('%s is kebab-case', name => {
    expect(name.replace(/^\[\.\]/, '')).toMatch(kebab);
  });
});
