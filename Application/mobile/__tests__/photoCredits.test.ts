import { readdirSync } from 'node:fs';
import path from 'node:path';
import { PHOTO_CREDITS } from '../src/lib/photoCredits';

// The server serves these photos to the app; every one of them needs a credit on the Help screen.
it('credits every seed photo the server ships', () => {
  const photos = readdirSync(path.join(__dirname, '..', '..', 'server', 'seed-photos')).filter((f) => f.endsWith('.jpg'));
  expect(photos.length).toBeGreaterThan(0);
  expect(PHOTO_CREDITS).toHaveLength(photos.length);
});
