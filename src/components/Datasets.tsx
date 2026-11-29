import React, { useContext, useState } from 'react';
import Dataset, { TABS } from './Dataset';
import BeanContext from '../BeanContext';

const YEARS = [2026, 2025, 2024];
const REGIONS = ['africa', 'indonesia', 'central-america', 'south-america'];

export default function Datasets() {
  const { beanNames, setBeanNames } = useContext(BeanContext);
  const [year, setYear] = useState(YEARS[0]);
  const [tab, setTab] = useState(0);

  // TODO: rankings and comparions have 5 and 6 rows respectively, so 1px difference in total height
  return (
    <div className={`${beanNames.length > 0 ? "print:hidden" : ""}`}>
      <header className="text-xl font-bold text-center cursor-pointer select-none">
        {YEARS.includes(year - 1) && <a onClick={() => setYear(year - 1)}>&lt;</a>}
        <a onClick={() => setBeanNames([])}>{year}</a>
        {YEARS.includes(year + 1) && <a onClick={() => setYear(year + 1)}>&gt;</a>}
      </header>

      <div className="flex flex-wrap items-start justify-between gap-1 text-l">
        {REGIONS.map((region) => (
          <Dataset key={`${year} ${region}`} year={year} region={region} tab={tab} />
        ))}
      </div>

      <nav className="flex flex-row justify-center gap-1 m-2">
        {TABS.map((name, index) => (
          <button
            key={name}
            title={name}
            className={`size-2 rounded-full transition-colors duration-800 ${tab === index ? 'bg-gray-600' : 'bg-gray-300'}`}
            onClick={() => setTab(index)}
          />
        ))}
      </nav>
    </div>
  );
}
