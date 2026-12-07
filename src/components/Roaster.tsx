import React, { useState, useEffect } from 'react';
import RoasterLink from './RoasterLink';
import { useParams } from 'react-router-dom';
import { RoasterProfilesProvider, ProcessType } from '../contexts/RoasterProfilesContext';
import { IkawaProvider } from "../contexts/IkawaContext"
import BeanHeader from './BeanHeader';
import RoasterProfilesTable from './RoasterProfilesTable';
import RoasterProfilesChart from './RoasterProfilesChart';
import BeanShape from '../types/BeanShape';
import { getBeanData } from '../utils/cache';

// TODO: keep the current device profile no matter what, maybe graph it separately
export default function Roaster() {
  const [beanData, setBeanData] = useState<BeanShape | null>(null);

  const { sku } = useParams<{ sku: string }>();
  if (!sku) return;

  useEffect(() => {
    if (!sku) return;
    getBeanData(sku).then(setBeanData);
  }, [sku]);

  if (!beanData) return;
  const initFolder = beanData.specifications['process'].toLowerCase() as ProcessType;

  // TODO: find related roasts for the same bean beanData.specifications[sku, density, altitude, country, local region, global region] in that order
  return (
    <RoasterProfilesProvider initFolder={initFolder}>
      <IkawaProvider>
        <div className="flex flex-col gap-2">
          <BeanHeader beanData={beanData} />
          <RoasterLink />
          <RoasterProfilesChart />
          <RoasterProfilesTable />
        </div>
      </IkawaProvider>
    </RoasterProfilesProvider>
  );
}
