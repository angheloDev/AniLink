import { Listing } from '../models/Listing';
import { Order } from '../models/Order';
import { PriceGuide } from '../models/PriceGuide';

/**
 * Temporary real photos for the demo data, kept in server/seed-photos and served at /seed-photos. They live on the
 * server, so the app downloads them like any listing photo. All are public domain or CC0, so no credit is needed.
 */
export const SEED_PHOTOS_PATH = '/seed-photos';
const url = (id: string) => `${SEED_PHOTOS_PATH}/${id}.jpg`;

/** Seeded listing title -> photo. Every seeded listing has one; listings people post without a photo keep the emoji art. */
const LISTING_PHOTOS: Record<string, string> = {
  'Baguio Tomatoes': 'tomato',
  'Native Eggplant (Talong)': 'eggplant',
  'Fresh Okra': 'okra',
  Ampalaya: 'ampalaya',
  'String Beans (Sitaw)': 'sitaw',
  'Sweet Corn': 'corn',
  'Fresh Pechay': 'pechay',
  Kangkong: 'kangkong',
  'Romaine Lettuce': 'lettuce',
  Mustasa: 'mustasa',
  'Kalabasa (Squash)': 'kalabasa',
  'Sayote (Chayote)': 'sayote',
  'Bell Pepper Mix': 'bellpepper',
  'Carabao Mangoes': 'mango',
  'Lakatan Bananas': 'banana',
  'Saba Bananas': 'banana',
  Papaya: 'papaya',
  Pineapple: 'pineapple',
  Calamansi: 'calamansi',
  Santol: 'santol',
  'Yakan Woven Cloth': 'yakan',
  'Handwoven Banig Mat': 'rattan',
  'Sampaguita Garlands': 'sampaguita',
  'Pearl-Shell Keychains': 'shellcraft',
  'Bamboo Basket': 'basket',
  'Camote (Sweet Potato)': 'kamote',
  Cassava: 'cassava',
  'Gabi (Taro)': 'gabi',
  'Ube (Purple Yam)': 'ube',
  'Ginger (Luya)': 'ginger',
  'Native Eggs': 'eggs',
  'Fresh Coconut': 'coconut',
  'Coconut Vinegar 1L': 'vinegar',
  'Dried Seaweed (Guso)': 'seaweed',
  'Malunggay Leaves': 'malunggay',
  Durian: 'durian',
  Mangosteen: 'mangosteen',
  Rambutan: 'rambutan',
  'Virgin Coconut Oil 500ml': 'coconutoil',
  'Brown Rice 25kg Sack': 'brownrice',
  'Jasmine White Rice 25kg Sack': 'whiterice',
  'Corn Grits': 'corngrits',
  'Mung Beans (Monggo)': 'monggo',
};

/** Price Guide crop -> photo. */
const GUIDE_PHOTOS: Record<string, string> = {
  Tomato: 'tomato',
  Eggplant: 'eggplant',
  Okra: 'okra',
  Ampalaya: 'ampalaya',
  'Sweet Corn': 'corn',
  Pechay: 'pechay',
  Kangkong: 'kangkong',
  Mango: 'mango',
  Lakatan: 'banana',
  Pineapple: 'pineapple',
  Papaya: 'papaya',
  Calamansi: 'calamansi',
  Camote: 'kamote',
  Cassava: 'cassava',
  Ginger: 'ginger',
  'Fresh Coconut': 'coconut',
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
