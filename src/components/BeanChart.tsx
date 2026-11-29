import React from 'react';
import RadarChart from './RadarChart';
import BeanShape, { MAX_FLAVOR, MAX_ATTRIBUTE } from '../types/BeanShape';
import { useBeans } from '../contexts/BeanContext';

export default function BeanChart() {
  const { beans } = useBeans();

  const attributeData = {
    labels: Object.keys(beans[0]['attributes'] || {}),
    datasets: beans.map((bean: BeanShape) => ({
      label: bean.sku,
      data: Object.values(bean['attributes']),
      backgroundColor: `rgba(217, 119, 6, 0.30)`, // same opacity works best
      borderWidth: 0,
    })),
  };

  const flavorData = {
    labels: Object.keys(beans[0]['flavors'] || {}),
    datasets: beans.map((bean: BeanShape) => ({
      label: bean.sku,
      data: Object.values(bean['flavors']),
      backgroundColor: `rgba(217, 119, 6, 0.30)`, // same opacity works best
      borderWidth: 0,
    })),
  };

  // TODO: visualize the ranking value on the radar chart (0..8) range
  // TODO: sizes should be relative, so it looks good on iPad + 4x6 label
  return (
    <div className="w-full h-[400px] my-3 flex flex-row justify-between items-center">
      <RadarChart data={attributeData} max={MAX_ATTRIBUTE} fontSize={13} />
      <RadarChart data={flavorData} max={MAX_FLAVOR} fontSize={13} />
    </div>
  );
}
