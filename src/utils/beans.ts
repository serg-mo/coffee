import assert from 'assert';
import BeanShape from '../types/BeanShape';
import DataShapeQuad from '../types/DataShapeQuad';
import DataShapePair from '../types/DataShapePair';

const beanCache = new Map<string, BeanShape>();
const datasetCache = new Map<string, DataShapeQuad | DataShapePair>();

export function getBeanData(name: string) {
  // NOTE: must be relative, because production is on domain/folder/, see webpack.config.js::publicPath
  // NOTE: should work for github pages and locally, e.g., /label
  const url = `${__webpack_public_path__}data/beans/${name.toLowerCase()}.json`;

  if (beanCache.has(url)) {
    return Promise.resolve(beanCache.get(url)); // must be a promise to match below
  }

  return fetch(url)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data) beanCache.set(url, data);
      return data;
    })
    .catch(() => null); // NOTE: silent fail
}

export function getDataset(year: number, region: string) {
  // NOTE: must be relative, because production is on domain/folder/, see webpack.config.js::publicPath
  const url = `${__webpack_public_path__}data/${year}/${region}.json`;

  if (datasetCache.has(url)) {
    return Promise.resolve(datasetCache.get(url)); // must be a promise to match below
  }

  return fetch(url)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data) datasetCache.set(url, data);
      return data;
    })
    .catch(() => null); // NOTE: silent fail
}

export function formatSeconds(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} `;
}

console.assert(formatSeconds(0) === '0:00 ');
console.assert(formatSeconds(60) === '1:00 ');
console.assert(formatSeconds(90) === '1:30 ');

export function formatPercent(fraction: number) {
  return `${(100 * fraction).toFixed()}%`;
}

console.assert(formatPercent(0) === '0%');
console.assert(formatPercent(0.5) === '50%');
console.assert(formatPercent(1) === '100%');

export function formatRoastLevel(temp: number): string {
  if (temp < 205) return 'Underdeveloped';
  if (temp < 210) return 'Light'; // City
  if (temp < 215) return 'Medium-Light'; // City+
  if (temp < 220) return 'Medium'; // Full City
  if (temp < 225) return 'Medium-Dark'; // Full City+
  return 'Dark';
}
