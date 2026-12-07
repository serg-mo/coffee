import React, { useEffect, useState } from 'react';
import { getBeanData } from '../utils/cache';
import BeanShape from '../types/BeanShape';

export default function BeanHeader({ sku }: { sku: string }) {
  const [beanData, setBeanData] = useState<BeanShape | null>(null);

  useEffect(() => {
    if (!sku) return;
    getBeanData(sku).then(setBeanData);
  }, [sku]);

  if (!beanData) return;

  const specs = [
    'density', // TODO: start measuring this
    'altitude',
    'category',
    'process',
  ]
    .map((sku) => beanData.specifications[sku])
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
