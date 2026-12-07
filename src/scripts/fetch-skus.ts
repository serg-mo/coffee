import fs from 'fs';
import { globSync } from 'glob';
import { fetchSkuUrls, BEANS_PATH } from './include.ts';

// only datasets have a json with a names prop
const files = globSync('./public/data/*/*.json');

const names = new Set(
    files.flatMap(file => {
        const data = JSON.parse(fs.readFileSync(file, 'utf8'));
        return data?.names ? Object.values(data.names) : [];
    }),
);
const skus = [...names].filter(Boolean).map(String).sort();

const beans = fs.existsSync(BEANS_PATH)
    ? JSON.parse(fs.readFileSync(BEANS_PATH, 'utf8'))
    : {};

const missing = skus.filter(sku => !beans[sku]);

if (!missing.length) {
    console.log('No missing beans');
    process.exit(0);
}

console.log(`${missing.length} missing skus\n`);
for (const sku of missing) {
    Object.assign(beans, await fetchSkuUrls(sku)); // accumulate sku => url map
    fs.writeFileSync(BEANS_PATH, JSON.stringify(beans, null, 2));
    await new Promise(resolve => setTimeout(resolve, 2000));
}