import React from 'react';
import Datasets from './Datasets';
import About from './About';
import BeanChart from './BeanChart';
import BeanTable from './BeanTable';
import { useBeans } from '../contexts/BeanContext';

// TODO: wins are only visible from the dataset, i.e., charts can't look it up
// TODO: rename/refactor beanNames to beanRanks, [name => wins]

// NOTE: must be separate from BeanProvider below
export default function Beans() {
  const { beans } = useBeans();

  // clamp(minimum, preferred, maximum)
  return (
    <div className="flex flex-col gap-2 print:gap-1">
      <Datasets />

      {beans.length > 0 ? <BeanChart /> : <About />}

      {beans.length > 0 &&
        (beans.length === 1 ? (
          <div className="flex flex-row w-full gap-2 print:gap-1">
            <div className="shrink-1 max-w-1/2">
              <BeanTable />
            </div>

            <div className="flex-1 min-w-0">
              {beans[0].notes && (
                <div className="p-2 bg-gray-200 font-bold text-center">{beans[0].notes}</div>
              )}
              <div className="p-2 leading-relaxed whitespace-pre-line text-justify truncate">
                {beans[0].description}
              </div>
            </div>
          </div>
        ) : (
          <BeanTable />
        ))}
    </div>
  );
}
