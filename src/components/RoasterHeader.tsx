import React from 'react';
import BeanShape from '../types/BeanShape';
import { REFERENCE_PROFILES, useRoasterProfiles } from '../contexts/RoasterProfilesContext';

export default function RoasterHeader({ beanData }: { beanData: BeanShape }) {
  const { folder, setFolder } = useRoasterProfiles();

  const specs = [
    'density', // TODO: start measuring this
    'altitude',
    'category',
    'process',
  ]
    .map((spec) => beanData.specifications[spec])
    .filter(Boolean);

  return (
    <header className="text-center space-y-1 my-2 text-gray-800">
      <div className="text-xl font-semibold">{beanData.sku}</div>

      <div className="flex items-center justify-center divide-x divide-gray-300 text-sm">
        {specs.map((spec, i) => (
          <div key={i} className="px-3">
            {spec}
          </div>
        ))}
      </div>

      <div className="flex justify-center flex-wrap gap-3 text-sm">
        {['all', ...Object.keys(REFERENCE_PROFILES)].map((f) => (
          <button
            key={f}
            onClick={() => setFolder(f === 'all' ? '' : f)}
            className={`px-2 rounded-lg border font-medium ${f === folder ? 'border-gray-400' : 'border-gray-200'}`}
          >
            {f}
          </button>
        ))}
      </div>
    </header>
  );
}
