import React, { useState } from 'react';
import Datasets from './Datasets';
import About from './About';
import BeanChart from './BeanChart';
import BeanTable from './BeanTable';
import { useBeans } from '../contexts/BeanContext';

// TODO: wins are only visible from the dataset, i.e., charts can't look it up
// TODO: rename/refactor beanNames to beanRanks, [name => wins]

function SingleBean({ isPrint }: { isPrint: boolean }) {
  const { beans } = useBeans();

  if (isPrint) {
    return (
      <div className="w-3/4 mx-auto flex flex-col gap-2">
        {beans[0].notes && <div className="p-2 font-bold text-center">{beans[0].notes}</div>}
        <BeanTable isPrint={isPrint} />
      </div>
    );
  }

  return (
    <div className="flex flex-row w-full gap-2">
      <div className="shrink-1 max-w-1/2">
        <BeanTable isPrint={isPrint} />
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

// NOTE: label is just SingleBean in portrait 4x6
export default function Beans({ isPrint }: { isPrint: boolean }) {
  const { beans } = useBeans();

  return (
    <div
      className={`mx-auto flex flex-col items-center gap-2 ${isPrint ? 'h-[6in] w-[4in] overflow-hidden gap-0' : 'p-2 lg:w-4xl max-w-4xl'}`}
    >
      {!isPrint && <Datasets />}
      {beans.length > 0 ? <BeanChart isPrint={isPrint} /> : <About />}
      {beans.length > 0 &&
        (beans.length === 1 ? (
          <SingleBean isPrint={isPrint} />
        ) : (
          !isPrint && <BeanTable isPrint={isPrint} />
        ))}
    </div>
  );
}
