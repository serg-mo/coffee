import React from 'react';
import BeanShape from '../types/BeanShape';
import RoasterLink from './RoasterLink';
import RoastButton from './RoastButton';
import AlogShape from '../types/AlogShape';
import RoastCard from './RoastCard';

export default function RoasterHeader({
  beanData,
  roast,
  setRoast,
}: {
  beanData: BeanShape;
  roast: AlogShape | null;
  setRoast: (roast: AlogShape) => void;
}) {
  return (
    <header className="flex flex-col gap-1 text-center text-gray-800 m-auto">
      <div className="text-xl print:text-[0.8em] font-semibold">{beanData.sku}</div>
      <div className="flex items-center justify-center divide-x divide-gray-300 text-sm print:text-[0.6em]">
        {['altitude', 'process']
          .map((spec) => beanData.specifications[spec])
          .filter(Boolean)
          .map((spec, i) => (
            <div key={i} className="px-2">
              {spec}
            </div>
          ))}
      </div>

      <div className="m-auto flex flex-row justify-center items-center gap-2 print:hidden">
        <RoasterLink />
        <RoastButton setRoast={setRoast} />
      </div>
      {roast && <RoastCard roast={roast} />}
    </header>
  );
}
