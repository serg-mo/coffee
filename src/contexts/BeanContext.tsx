import React, { createContext, useContext, useEffect, useState } from 'react';
import BeanShape from '../types/BeanShape';
import { getBeanData } from '../utils/cache';

const MAX_COMPARISON_BEANS = 6;

const BeanContext = createContext<{
  beans: BeanShape[];
  beanData: Record<string, BeanShape>;
  beanNames: string[];
  setBeanNames: (names: string[]) => void;
  toggleBean: (name: string) => void;
}>({
  beans: [],
  beanData: {},
  beanNames: [],
  setBeanNames: () => {},
  toggleBean: () => {},
});

export function BeanProvider({ children }: { children: React.ReactNode }) {
  // TODO: wins are only visible from the dataset, i.e., charts can't look it up
  // TODO: rename/refactor beanNames to beanRanks, [name => wins]
  const [beanNames, setBeanNames] = useState<string[]>([]);
  const [beanData, setBeanData] = useState<Record<string, BeanShape>>({}); // NOTE: names change, data stays

  useEffect(() => {
    // NOTE: we re-try missing ones every time the list changes
    const missingNames = beanNames.filter((sku) => !beanData[sku]);
    if (!missingNames.length) return;

    Promise.all(missingNames.map(getBeanData)).then((results) => {
      setBeanData((prev) => ({
        ...prev,
        ...Object.fromEntries(
          missingNames.map((sku, i) => [sku, results[i]]).filter(([, value]) => value), // SKU => BeanShape
        ),
      }));
    });
  }, [beanNames]);

  const toggleBean = (name: string) =>
    setBeanNames((prev: string[]) =>
      prev.includes(name)
        ? prev.filter((v: string) => v !== name)
        : [...prev, name].slice(0, MAX_COMPARISON_BEANS),
    );

  const beans = beanNames.map((name) => beanData[name]).filter(Boolean);
  // console.log({ beanNames, beanData, beans });

  const value = {
    beans, // TODO: probably redundant
    beanData,
    beanNames,
    setBeanNames,
    toggleBean,
  };

  return <BeanContext.Provider value={value}>{children}</BeanContext.Provider>;
}

export function useBeans() {
  const context = useContext(BeanContext);
  if (!context) throw new Error('useRoaster must be used within BeanProvider');
  return context;
}
