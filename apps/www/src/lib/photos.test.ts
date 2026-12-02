import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, describe, expect, it } from 'vitest';

import { readPhotoFolder } from '@/lib/photos';

let dir: string | undefined;

afterEach(async () => {
  if (dir) await rm(dir, { recursive: true, force: true });
  dir = undefined;
});

describe('readPhotoFolder', () => {
  it('skips a corrupt file and still returns the readable photos', async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'photos-'));
    const jpeg = await sharp({
      create: { width: 40, height: 30, channels: 3, background: { r: 18, g: 72, b: 140 } },
    })
      .jpeg()
      .toBuffer();
    await writeFile(path.join(dir, '2025-11-15--new-york-us--city-skyline.jpg'), jpeg);
    await writeFile(path.join(dir, 'broken.jpg'), Buffer.from([0x00, 0x01, 0x02, 0x03]));

    const photos = await readPhotoFolder(dir);

    expect(photos).toHaveLength(1);
    expect(photos[0]).toMatchObject({
      date: '2025-11-15',
      location: 'New York US',
      alt: 'City skyline',
      width: 40,
      height: 30,
    });
  });
});
