import React, { useContext, useState } from 'react';
import Dataset, { TABS } from './Dataset';
import BeanContext from '../BeanContext';

const YEARS = [2026, 2025, 2024];
const REGIONS = ['africa', 'indonesia', 'central-america', 'south-america'];

export default function Datasets() {
  const { setBeanNames } = useContext(BeanContext);
  const [year, setYear] = useState(YEARS[0]);
  const [tab, setTab] = useState(0);

  // TODO: visualize the ranking value on the radar chart (0..8) range
  return (
    <div className="m-2">
      <div className="">
        <header className="text-xl font-bold text-center cursor-pointer select-none">
          {YEARS.includes(year - 1) && <a onClick={() => setYear(year - 1)}>&lt;</a>}
          <a onClick={() => setBeanNames([])}>{year}</a>
          {YEARS.includes(year + 1) && <a onClick={() => setYear(year + 1)}>&gt;</a>}
        </header>
        <div className="flex flex-wrap items-start justify-between gap-1">
          {REGIONS.map((region) => (
            <Dataset key={`${year} ${region}`} year={year} region={region} tab={tab} />
          ))}
        </div>
      </div>

      <nav className="flex flex-row justify-center gap-1 mt-2">
        {TABS.map((name, index) => (
          <button
            key={name}
            title={name}
            className={`h-2 w-2 rounded-full transition-colors duration-800 ${tab === index ? 'bg-gray-600' : 'bg-gray-300'}`}
            onClick={() => setTab(index)}
          />
        ))}
      </nav>
    </div>
  );
}
