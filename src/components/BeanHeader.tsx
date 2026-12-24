import React from 'react';
import BeanShape from '../types/BeanShape';

export default function BeanHeader({ beanData }: { beanData: BeanShape }) {
  return (
    <header className="flex flex-col gap-1 text-center">
      <div className="text-xl font-semibold">{beanData.sku}</div>
      <div className="flex items-center justify-center divide-x divide-gray-300 text-sm">
        {['altitude', 'process']
          .map((spec) => beanData.specifications[spec])
          .filter(Boolean)
          .map((spec, i) => (
            <div key={i} className="px-2">
              {spec}
            </div>
          ))}
      </div>
    </header>
  );
}
