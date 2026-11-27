import { exit } from 'process';
import { searchBySku, fetchProductUrl } from './include';

const sku = (process.argv[2] || '').toUpperCase(); // all caps, always
if (!sku) {
  console.error('Usage: npm run fetch-sku <sku>');
  exit(1);
}

const url = await searchBySku(sku);
if (url) {
  await fetchProductUrl(url);
}
