import { connect, disconnect } from '../db';
import { attachSeedPhotos } from './photos';

// `npm run seed:photos`: adds the real produce photos to an already-seeded database without wiping accounts or orders.
(async () => {
  await connect();
  const r = await attachSeedPhotos();
  console.log(`Added photos to ${r.listings} listings, ${r.orders} orders and ${r.guides} price guide crops.`);
  await disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
