import React, { useEffect, useState } from 'react';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import { useRoaster } from '../contexts/RoasterContext';

// https://www.ikawacoffee.com/pro-sample-roaster-profiles/
const REFERENCE_PROFILES = {
  washed: ['Espresso Medium +', 'Espresso Medium ++', 'Espresso Medium +++'],
  natural: ['Espresso Medium +', 'Espresso Medium ++', 'Espresso Medium +++'],
  espresso: [
    'IKAWA SCA Ben Put',
    'IKAWA SCA Geoff Woodley',
    'WBC 2017 Eiermann El Puente',
    'WBC 2017 Ben Put',
  ],
  sample: [
    'Alexandru Niculae-Eval',
    'Anthony 19 grams',
    'Atlas Universal Sample Roast',
    'Caravela for IKAWA',
    'CoffeeMind REF',
    'HighAlt1800m Christopher Feran',
    'Patrik Rolf WBrC 2019',
    'Square Mile',
    'Sustainable Harvest Standard',
  ],
  // africa: ['Raw Materials Rwandan Tasting Set V2'],
  // indonesia: [],
  // 'central america': ['Adam Shaw SCAA', 'Rob Hoos Sample Roast'],
  // 'south america': ['Brazil Minas Gerais - Luli', 'Washed Typica Mexico Ensambles'],
};

// TODO: keep the current device profile no matter what, maybe graph it separately

const referenceProfileCache = new Map<string, DeviceRoastProfileHome>();

function getReferenceProfile(folder: string, fileName: string) {
  // NOTE: must be relative, because production is on domain/folder/, see webpack.config.js::publicPath
  // NOTE: should work for github pages and locally, e.g., /label
  const url = `${__webpack_public_path__}data/profiles/${folder}/${fileName}.json`;

  if (referenceProfileCache.has(url)) {
    return referenceProfileCache.get(url);
  }

  return fetch(url)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data) {
        // NOTE: file name over original name to keep the profile intact
        data.name = fileName;

        referenceProfileCache.set(url, data);
        return data;
      }
    })
    .catch(() => null); // NOTE: silent fail
}

export default function RoasterProfiles() {
  const { setProfiles } = useRoaster();
  const [folder, setFolder] = useState<keyof typeof REFERENCE_PROFILES>();

  useEffect(() => {
    if (!folder) return;

    Promise.all(
      REFERENCE_PROFILES[folder].map((fileName) => getReferenceProfile(folder, fileName)),
    ).then(setProfiles);
  }, [folder]);

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {Object.keys(REFERENCE_PROFILES).map((f) => (
        <button
          key={f}
          onClick={() => setFolder(f as keyof typeof REFERENCE_PROFILES)}
          className={`rounded-full border px-3 py-1 text-xs border-gray-300 ${f === folder ? 'bg-gray-300 text-gray-800' : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
        >
          {f}
        </button>
      ))}
    </div>
  );
}
