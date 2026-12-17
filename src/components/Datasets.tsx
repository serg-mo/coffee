import React, { useState } from 'react';
import Dataset, { TABS } from './Dataset';
import { useBeans } from '../contexts/BeanContext';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const YEARS = [2026, 2025, 2024];
const REGIONS = ['africa', 'indonesia', 'central-america', 'south-america'];

export default function Datasets() {
  const { beanNames, setBeanNames } = useBeans();
  const [year, setYear] = useState(YEARS[0]);
  const [tab, setTab] = useState(0);

  // TODO: rankings and comparions have 5 and 6 rows respectively, so 1px difference in total height
  return (
    <div className={beanNames.length > 0 ? 'print:hidden' : ''}>
      <header className="flex flex-row items-center justify-center text-[1.5em] font-bold text-center cursor-pointer select-none">
        <span className="size-4 print:hidden">
          {YEARS.includes(year - 1) && (
            <a onClick={() => setYear(year - 1)}>
              <FaChevronLeft className="size-4" />
            </a>
          )}
        </span>

        <a onClick={() => setBeanNames([])}>{year}</a>

        <span className="size-4 print:hidden">
          {YEARS.includes(year + 1) && (
            <a onClick={() => setYear(year + 1)}>
              <FaChevronRight className="size-4" />
            </a>
          )}
        </span>
      </header>

      <div className="flex flex-wrap items-center justify-between print:justify-center gap-1 text-[1.2em]">
        {REGIONS.map((region) => (
          <Dataset key={`${year} ${region}`} year={year} region={region} tab={tab} />
        ))}
      </div>

      <nav className="flex flex-row justify-center gap-1 m-2 print:hidden">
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
