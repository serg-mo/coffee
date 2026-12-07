import React, { useEffect, useState } from 'react';
import Datasets from './Datasets';
import About from './About';
import BeanChart from './BeanChart';
import BeanTable from './BeanTable';
import { useBeans } from '../contexts/BeanContext';
import { BeanProvider } from '../contexts/BeanContext';

// TODO: wins are only visible from the dataset, i.e., charts can't look it up
// TODO: rename/refactor beanNames to beanRanks, [name => wins]

// NOTE: must be separate from BeanProvider below
function Page() {
  const { beans } = useBeans();

  return (
    <div className="w-full lg:w-4xl max-w-4xl h-screen">
      <Datasets />

      {beans.length > 0 ? <BeanChart /> : <About />}

      {beans.length > 0 &&
        (beans.length === 1 ? (
          <div className="flex flex-row w-full gap-4">
            <div className="w-1/2">
              <BeanTable />
            </div>

            <div className="w-1/2 leading-relaxed whitespace-pre-line text-justify">
              {beans[0].description}
            </div>
          </div>
        ) : (
          <BeanTable />
        ))}
    </div>
  );
}

export default function Home() {
  return (
    <BeanProvider>
      <Page />
    </BeanProvider>
  );
}
