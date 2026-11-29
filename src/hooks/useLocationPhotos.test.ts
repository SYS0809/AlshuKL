import assert from 'node:assert/strict';
import test from 'node:test';
import {
  deduplicateGalleryImages,
  normalizePhotoUrl,
} from './useLocationPhotos';
import type { GalleryImage } from '../types/trip';

test('deduplicateGalleryImages removes duplicate URLs within an activity', () => {
  const input: GalleryImage[] = [
    {
      src: 'https://images.unsplash.com/photo-1?w=1080&q=80',
      alt: 'Tower 1',
      caption: 'Tower 1',
    },
    {
      src: 'https://images.unsplash.com/photo-1?w=800&q=60',
      alt: 'Tower 1 duplicate size',
      caption: 'Tower 1 duplicate',
    },
    {
      src: 'https://images.unsplash.com/photo-2?w=1080',
      alt: 'Tower 2',
      caption: 'Tower 2',
    },
    {
      src: 'https://images.unsplash.com/photo-3?w=1080',
      alt: 'Tower 3',
      caption: 'Tower 3',
    },
  ];

  const out = deduplicateGalleryImages(input, undefined, 4);
  assert.equal(out.length, 3);
  assert.deepEqual(
    out.map((i) => i.alt),
    ['Tower 1', 'Tower 2', 'Tower 3']
  );
});

test('deduplicateGalleryImages excludes photos already claimed by other activities', () => {
  const claimed = new Set([
    normalizePhotoUrl('https://upload.wikimedia.org/wikipedia/commons/a/a1/kl.jpg'),
  ]);

  const input: GalleryImage[] = [
    {
      src: 'https://upload.wikimedia.org/wikipedia/commons/a/a1/kl.jpg',
      alt: 'Already used',
      caption: 'Already used',
    },
    {
      src: 'https://upload.wikimedia.org/wikipedia/commons/b/b2/skybridge.jpg',
      alt: 'Fresh photo',
      caption: 'Fresh photo',
    },
  ];

  const out = deduplicateGalleryImages(input, claimed, 4);
  assert.equal(out.length, 1);
  assert.equal(out[0]?.alt, 'Fresh photo');
});
