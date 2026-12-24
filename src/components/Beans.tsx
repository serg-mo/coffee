import React, { useState } from 'react';
import Datasets from './Datasets';
import About from './About';
import BeanChart from './BeanChart';
import BeanTable from './BeanTable';
import { useBeans } from '../contexts/BeanContext';
import PrintToggle from './PrintToggle';

// TODO: wins are only visible from the dataset, i.e., charts can't look it up
// TODO: rename/refactor beanNames to beanRanks, [name => wins]


function SingleBean() {
  const { beans } = useBeans();

  return (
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
  );
}

export default function Beans() {
  const { beans } = useBeans();
  const [isPrint, setIsPrint] = useState(false);

  return (
    <div className="flex flex-col items-center gap-2 print:gap-1">
      <PrintToggle isPrint={isPrint} setIsPrint={setIsPrint} />

      <Datasets />

      {beans.length > 0 ? <BeanChart /> : <About />}
      {beans.length > 0 && (beans.length === 1 ? (<SingleBean />) : (<BeanTable />))}
    </div>
  );
}
