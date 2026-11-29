import React, { useContext } from 'react';
import { IoMdCloseCircle } from 'react-icons/io';
import { FaChartArea } from 'react-icons/fa';
import { useBeans } from '../contexts/BeanContext';
import BeanShape from '../types/BeanShape';
import { Link } from 'react-router-dom';

const COMPARISON_SPECS = [
  'category', // conventional or organic
  'country',
  'process',
  'variety',
  'altitude',
  'harvest',
];

function formatBeanSpec(bean: BeanShape, spec: string) {
  const value = bean.specifications?.[spec];
  if (!value) return '-';

  return spec === 'harvest' ? formatHarvest(value) : value;
}

function formatHarvest(value: string) {
  // lowecase everything
  const months = [
    'january',
    'february',
    'march',
    'april',
    'may',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ];

  // 'May - September' => ['may', 'september']
  const [start, end = start] = value.toLowerCase().match(/[a-z]+/g) ?? [];
  if (!start || !end) return null;
  // console.log({ start, end })

  // indecies, not month numbers
  const current = new Date().getMonth();
  const from = months.findIndex((m) => start.startsWith(m));
  const to = months.findIndex((m) => end.startsWith(m));
  if (from < 0 || to < 0) return null;
  // console.log({ from, to })

  // NOTE: peak freshness at 3-6 months after harvest
  return (
    <div className="flex justify-between w-fit max-w-content">
      {months.map((month, index) => {
        const isCurrent = index === current;
        const isHighlighted =
          from <= to
            ? index >= from && index <= to // regular, 3-7
            : index >= from || index <= to; // wrap around, 7-3

        const className = `${isHighlighted ? 'bg-gray-400' : 'bg-gray-200'} ${isCurrent ? 'border-gray-800' : 'border-gray-200'}`;

        return (
          <span
            key={month}
            className={`text-[9px] size-[11px] leading-none font-bold flex items-center justify-center rounded-full border ${className}`}
          >
            {month[0].toUpperCase()}
          </span>
        );
      })}
    </div>
  );
}

export default function BeanTable() {
  const { beanNames, beanData, toggleBean } = useBeans();
  const beans = beanNames.map((name) => beanData[name]).filter(Boolean);

  const specs = beans.length === 1 ? Object.keys(beans[0].specifications) : COMPARISON_SPECS;
  const colStyle = beans.length === 1 ? 'w-min' : 'w-24 max-w-min';

  // I want a complete redraw every time the beans change, hence the key
  return (
    <table className="w-full table-fixed" key={`bean-table-${beans.length}`}>
      <thead>
        <tr className="bg-gray-200">
          <th className={`${colStyle} p-2 text-left font-bold`}>SKU</th>
          {beans.map((bean) => {
            const cartUrl = `https://www.coffeebeancorral.com/search?q=${bean.sku}`;
            const roastUrl = `/roaster/${bean.sku}`;

            return (
              <td key={bean.sku} className="p-2 truncate">
                <div className="flex flex-row items-center gap-1">
                  <a
                    href={cartUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline truncate cursor-pointer"
                  >
                    {bean.sku?.toUpperCase()}
                  </a>
                  {beans.length == 1 ? (
                    <Link to={roastUrl} target="_blank">
                      <FaChartArea />
                    </Link>
                  ) : (
                    <IoMdCloseCircle
                      onClick={() => toggleBean(bean.sku)}
                      className="shrink-0 cursor-pointer"
                    />
                  )}
                </div>
              </td>
            );
          })}
        </tr>
      </thead>

      <tbody>
        {specs.map((spec) => (
          <tr key={spec} className="border-b border-gray-300">
            <td className="p-2 text-left font-bold text-nowrap capitalize">{spec}</td>
            {beans.map((bean) => (
              <td
                key={bean.sku}
                title={bean.specifications?.[spec] || '-'}
                className="truncate p-2"
              >
                {formatBeanSpec(bean, spec)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
