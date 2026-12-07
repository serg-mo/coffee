import React from 'react';
import RoasterLink from './RoasterLink';
import RoasterProfiles from './RoasterProfiles';
import { useParams } from 'react-router-dom';
import { RoasterProvider } from '../contexts/RoasterContext';
import BeanHeader from './BeanHeader';

// https://www.ikawacoffee.com/pro-sample-roaster-profiles/
export default function Roaster() {
  const { sku } = useParams<{ sku: string }>();
  if (!sku) return;

  // TODO: find related roasts for the same bean beanData.specifications[sku, density, altitude, country, local region, global region] in that order
  return (
    <RoasterProvider>
      <div className="flex flex-col gap-2">
        <BeanHeader sku={sku} />
        <RoasterLink />
        <RoasterProfiles />
      </div>
    </RoasterProvider>
  );
}
