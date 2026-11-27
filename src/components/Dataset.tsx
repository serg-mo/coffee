import React, { useContext, useEffect, useState } from 'react';
import DataShapeQuad from '../types/DataShapeQuad';
import DataShapePair from '../types/DataShapePair';
import DatasetComparisonsPair from './DatasetComparisonsPair';
import DatasetRankings from './DatasetRankings';
import BeanContext from '../BeanContext';
import { getDataset } from '../utils/beans';

export const TABS = ['rankings', 'comparisons']; // must match with below

export default function Dataset({
  year,
  region,
  tab,
}: {
  year: number;
  region: string;
  tab: number;
}) {
  const { setBeanNames } = useContext(BeanContext);
  const [dataset, setDataset] = useState<DataShapeQuad | DataShapePair | null>(null);

  // TODO: two network calls in strict mode, cache does not help because they are both inflight
  useEffect(() => {
    getDataset(year, region).then(setDataset);
  }, [year, region]);

  if (!dataset) {
    return <div className="text-center">loading...</div>;
  }

  return (
    <div className="">
      <h2
        className="text-xl font-bold text-center capitalize cursor-pointer select-none"
        onClick={() => setBeanNames(dataset?.names ? Object.values(dataset.names) : [])}
      >
        {region.replace('-', ' ')}
      </h2>

      {/* NOTE: empty and partial datasets will render placeholders */}
      {tab === 0 && <DatasetRankings dataset={dataset} />}

      {tab === 1 && <DatasetComparisonsPair dataset={dataset as DataShapePair} />}
    </div>
  );
}
