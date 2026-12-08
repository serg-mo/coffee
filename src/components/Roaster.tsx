import React from 'react';
import RoasterLink from './RoasterLink';
import { useParams } from 'react-router-dom';
import { RoasterProfilesProvider } from '../contexts/RoasterProfilesContext';
import BeanHeader from './BeanHeader';
import RoasterProfilesTable from './RoasterProfilesTable';
import RoasterProfilesChart from './RoasterProfilesChart';

// TODO: keep the current device profile no matter what, maybe graph it separately
export default function Roaster() {
  const { sku } = useParams<{ sku: string }>();
  if (!sku) return;

  // TODO: find related roasts for the same bean beanData.specifications[sku, density, altitude, country, local region, global region] in that order
  return (
    <RoasterProfilesProvider sku={sku}>
      <div className="flex flex-col gap-2">
        <BeanHeader />
        <RoasterLink />
        <RoasterProfilesChart />
        <RoasterProfilesTable />
      </div>
    </RoasterProfilesProvider>
  );
}
