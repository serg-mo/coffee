import { fetchProductUrl } from './include.ts';

const url = process.argv[2];
if (!url) {
  console.error('Usage: npm run fetch-url <url>');
  process.exit(1);
}

await fetchProductUrl(url);
