import { existsSync } from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { Listing } from '../src/models/Listing';
import { Order } from '../src/models/Order';
import { PriceGuide } from '../src/models/PriceGuide';
import { attachSeedPhotos, SEED_PHOTO_FILES } from '../src/seed/photos';
import { seed } from '../src/seed/seed';
import { setupDb, teardownDb } from './helpers';

const app = createApp();

beforeAll(async () => {
  await setupDb();
  await seed();
});
afterAll(teardownDb);

describe('seed photos', () => {

  it('ships every photo the seed points at', () => {
    for (const f of SEED_PHOTO_FILES) expect(existsSync(path.join(__dirname, '..', 'seed-photos', f)), f).toBe(true);
  });

  it('serves them as images', async () => {
    const res = await request(app).get('/seed-photos/tomato.jpg');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/image\/jpeg/);
  });

  it('gives the matching seeded listings, orders and price guide crops a real photo', async () => {
    expect((await Listing.findOne({ title: 'Baguio Tomatoes' }))!.photos).toEqual(['/seed-photos/tomato.jpg']);
    expect((await Listing.findOne({ title: 'Handwoven Banig Mat' }))!.photos).toEqual(['/seed-photos/rattan.jpg']);
    expect((await Listing.findOne({ title: 'Durian' }))!.photos).toEqual(['/seed-photos/durian.jpg']);
    expect(await Listing.countDocuments({ photos: { $size: 0 } })).toBe(0);
    expect(await PriceGuide.countDocuments({ photo: null })).toBe(0);
    expect((await Order.findOne({ title: 'Carabao Mangoes', quantity: 10 }))!.photo).toBe('/seed-photos/mango.jpg');
    expect((await PriceGuide.findOne({ crop: 'Lakatan' }))!.photo).toBe('/seed-photos/banana.jpg');
  });

  it('adds photos to an older database without touching uploaded ones', async () => {
    await Listing.updateMany({ title: 'Kangkong' }, { $set: { photos: [] } });
    await Listing.updateMany({ title: 'Pineapple' }, { $set: { photos: ['/uploads/mine.jpg'] } });
    await PriceGuide.updateMany({ crop: 'Mango' }, { $unset: { photo: 1 } });

    const r = await attachSeedPhotos();
    expect(r.listings).toBe(1);
    expect(r.guides).toBe(1);
    expect((await Listing.findOne({ title: 'Kangkong' }))!.photos).toEqual(['/seed-photos/kangkong.jpg']);
    expect((await Listing.findOne({ title: 'Pineapple' }))!.photos).toEqual(['/uploads/mine.jpg']);
    expect((await PriceGuide.findOne({ crop: 'Mango' }))!.photo).toBe('/seed-photos/mango.jpg');

    expect(await attachSeedPhotos()).toEqual({ listings: 0, orders: 0, guides: 0 });
  });
});
