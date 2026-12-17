import fs from 'fs';
import { fetchProductUrl, BEANS_PATH, getSkuPath } from './include';

const beans: Record<string, string> = fs.existsSync(BEANS_PATH)
  ? JSON.parse(fs.readFileSync(BEANS_PATH, 'utf8'))
  : {};

for (const [sku, url] of Object.entries(beans)) {
  if (fs.existsSync(getSkuPath(sku))) continue;

  await fetchProductUrl(url);
  await new Promise((resolve) => setTimeout(resolve, 2_000)); // milliseconds
}
