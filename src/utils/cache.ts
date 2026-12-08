import BeanShape from '../types/BeanShape';
import DataShapeQuad from '../types/DataShapeQuad';
import DataShapePair from '../types/DataShapePair';
import { literalEval } from 'py-ast';
import DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';

const beanCache = new Map<string, BeanShape>();
const datasetCache = new Map<string, DataShapeQuad | DataShapePair>();
const roastCache = new Map<string, any>();
const profileCache = new Map<string, DeviceRoastProfileHome>();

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

export function getRoast(name: string) {
  // NOTE: must be relative, because production is on domain/folder/, see webpack.config.js::publicPath
  const url = `${__webpack_public_path__}data/roasts/${name}.alog`;

  if (roastCache.has(url)) {
    return Promise.resolve(roastCache.get(url)); // must be a promise to match below
  }

  return fetch(url)
    .then((res) => (res.ok ? res.text() : null))
    .then((data) => {
      const unpacked = data ? literalEval(data) : null;
      // console.log({ data, unpacked })
      if (unpacked) roastCache.set(url, unpacked);
      return unpacked;
    });
  // .catch(() => null); // NOTE: silent fail
}

export function getProfile(name: string) {
  // NOTE: must be relative, because production is on domain/folder/, see webpack.config.js::publicPath
  // NOTE: should work for github pages and locally, e.g., /label
  const url = `${__webpack_public_path__}data/profiles/${name}.json`;

  if (profileCache.has(url)) {
    return profileCache.get(url);
  }

  return fetch(url)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data) {
        // NOTE: file name over original name to keep the profile intact
        // data.name = name;

        profileCache.set(url, data);
        return data;
      }
    })
    .catch(() => null); // NOTE: silent fail
}
