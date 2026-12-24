import React, { useEffect, useState } from 'react';
import { IoMdCloseCircle } from 'react-icons/io';
import { FaFire, FaShoppingCart } from 'react-icons/fa';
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
    <div className="flex tracking-wider font-bold flex items-center justify-center w-fit max-w-content">
      {months.map((month, index) => {
        const isCurrent = index === current;
        const isHighlighted =
          from <= to
            ? index >= from && index <= to // regular, 3-7
            : index >= from || index <= to; // wrap around, 7-3

        // TODO: this gray does not show up on the labels
        return (
          <span
            key={month}
            className={`${isHighlighted ? 'text-gray-500' : 'text-gray-300'} ${isCurrent ? 'underline' : ''}`}
          >
            {month[0].toUpperCase()}
          </span>
        );
      })}
    </div>
  );
}

export default function BeanTable({ isPrint }: { isPrint: boolean }) {
  const { beanNames, beanData, toggleBean, setBeanNames } = useBeans();
  const beans = beanNames.map((name) => beanData[name]).filter(Boolean);

  const specs = beans.length === 1 ? Object.keys(beans[0].specifications) : COMPARISON_SPECS;
  const firstColStyle = `${beans.length === 1 ? 'w-min' : 'w-24'} p-2 print:p-0.5 text-left font-bold text-nowrap capitalize`;
  const tableStyle = isPrint ? 'w-fit mx-auto' : `${beans.length > 1 ? 'w-full table-fixed' : ''}`;

  // redraw every time the beans change, hence the key
  return (
    <table className={tableStyle} key={`bean-table-${beanNames.join('-')}`}>
      <thead>
        <tr className="bg-gray-200">
          <th className={firstColStyle}>SKU</th>
          {beans.map((bean) => {
            // TODO: instead of search use fetched url from public/data/beans.json
            return (
              <td key={bean.sku} className="p-2 print:p-0.5 truncate">
                <div className="flex flex-row items-center gap-x-2">
                  <div
                    title={bean.sku?.toUpperCase()}
                    className="truncate cursor-pointer hover:underline"
                    onClick={() => setBeanNames([bean.sku])}
                  >
                    {bean.sku?.toUpperCase()}
                  </div>

                  {!isPrint && (
                    <>
                      <Link
                        to={`https://www.coffeebeancorral.com/search?q=${bean.sku}`}
                        target="_blank"
                      >
                        <FaShoppingCart className="shrink-0 cursor-pointer" />
                      </Link>
                      {beans.length == 1 ? (
                        <Link to={`/roaster/${bean.sku}`} target="_blank">
                          <FaFire className="shrink-0 cursor-pointer" />
                        </Link>
                      ) : (
                        <IoMdCloseCircle
                          onClick={() => toggleBean(bean.sku)}
                          className="shrink-0 cursor-pointer"
                        />
                      )}
                    </>
                  )}
                </div>
              </td>
            );
          })}
        </tr>
      </thead>

      <tbody>
        {specs.map((spec) => {
          return (
            <tr key={spec} className="border-b border-gray-300">
              <td className={firstColStyle}>{spec}</td>
              {beans.map((bean) => {
                const style = `${beans.length == 1 ? (isPrint ? 'max-w-40' : 'max-w-24') : ''} truncate p-2 print:p-0.5`;
                const value = bean.specifications?.[spec] || '-';
                return (
                  <td key={bean.sku} title={value} className={style}>
                    {spec === 'harvest' && !isPrint ? formatHarvest(value) : value}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
