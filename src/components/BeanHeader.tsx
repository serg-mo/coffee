import React from 'react';
import { useRoasterProfiles } from '../contexts/RoasterProfilesContext';

export default function BeanHeader() {
  const { beanData } = useRoasterProfiles();
  if (!beanData) return;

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
    </header>
  );
}
