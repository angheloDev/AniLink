import { Listing } from '../models/Listing';
import { Order } from '../models/Order';
import { PriceGuide } from '../models/PriceGuide';

/**
 * Real produce photos for the demo data: the same files the company website uses, kept in server/seed-photos
 * and served at /seed-photos. They live on the server, so the app downloads them like any listing photo.
 * Who took each photo, and its licence, is in server/seed-photos/CREDITS.md.
 */
export const SEED_PHOTOS_PATH = '/seed-photos';
const url = (id: string) => `${SEED_PHOTOS_PATH}/${id}.jpg`;

/** Seeded listing title -> photo. Listings without a matching photo keep the emoji art. */
const LISTING_PHOTOS: Record<string, string> = {
  'Baguio Tomatoes': 'tomato',
  'Native Eggplant (Talong)': 'eggplant',
  'Sweet Corn': 'corn',
  'Fresh Pechay': 'pechay',
  Kangkong: 'kangkong',
  'Carabao Mangoes': 'mango',
  'Lakatan Bananas': 'banana',
  'Saba Bananas': 'banana',
  Pineapple: 'pineapple',
  'Camote (Sweet Potato)': 'kamote',
  Cassava: 'cassava',
  'Bamboo Basket': 'basket',
  'Handwoven Banig Mat': 'rattan',
};

/** Price Guide crop -> photo. */
const GUIDE_PHOTOS: Record<string, string> = {
  Tomato: 'tomato',
  Eggplant: 'eggplant',
  'Sweet Corn': 'corn',
  Pechay: 'pechay',
  Kangkong: 'kangkong',
  Mango: 'mango',
  Lakatan: 'banana',
  Pineapple: 'pineapple',
  Camote: 'kamote',
  Cassava: 'cassava',
};

export const SEED_PHOTO_FILES = [...new Set([...Object.values(LISTING_PHOTOS), ...Object.values(GUIDE_PHOTOS)])].map((id) => `${id}.jpg`);

export function listingPhotos(title: string): string[] {
  const id = LISTING_PHOTOS[title];
  return id ? [url(id)] : [];
}

export function guidePhoto(crop: string): string | null {
  const id = GUIDE_PHOTOS[crop];
  return id ? url(id) : null;
}

/**
 * Adds the photos to a database that was seeded before they existed, without wiping anything.
 * Only fills listings, orders and guides that have no photo yet, so photos people uploaded are kept.
 */
export async function attachSeedPhotos(): Promise<{ listings: number; orders: number; guides: number }> {
  let listings = 0;
  let orders = 0;
  let guides = 0;
  for (const title of Object.keys(LISTING_PHOTOS)) {
    const photos = listingPhotos(title);
    const ids = (await Listing.find({ title, photos: { $size: 0 } }, { _id: 1 }).lean()).map((l) => l._id);
    if (!ids.length) continue;
    const r = await Listing.updateMany({ _id: { $in: ids } }, { $set: { photos } });
    listings += r.modifiedCount;
    const o = await Order.updateMany({ listingId: { $in: ids }, $or: [{ photo: { $exists: false } }, { photo: null }] }, { $set: { photo: photos[0] } });
    orders += o.modifiedCount;
  }
  for (const crop of Object.keys(GUIDE_PHOTOS)) {
    const r = await PriceGuide.updateMany({ crop, $or: [{ photo: { $exists: false } }, { photo: null }] }, { $set: { photo: guidePhoto(crop) } });
    guides += r.modifiedCount;
  }
  return { listings, orders, guides };
}
