import React, { useEffect, useState, createContext, useContext } from 'react';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import ikawaUrlToDeviceProfile from '../utils/ikawaUrl';
import RoasterLink from './RoasterLink';
import RoasterProfilesTable from './RoasterProfilesTable';
import RoasterProfilesChart from './RoasterProfilesChart';
import RoasterProfiles from './RoasterProfiles';
import RoasterLog from './RoasterLog';
import { useParams } from 'react-router-dom';
import { getBeanData } from '../utils/beans';
import BeanShape from '../types/BeanShape';
import { RoasterProvider } from '../contexts/RoasterContext';

function BeanHeader({ beanData }: { beanData: BeanShape }) {
  const specs = [
    'density', // TODO: start measuring this
    'altitude',
    'category',
    'process',
  ].map(name => beanData.specifications[name])
    .filter(Boolean);

  return (
    <header className="text-center space-y-1 my-2 text-gray-800">
      <div className="text-xl font-semibold">{beanData.name}</div>

      <div className="flex items-center justify-center divide-x divide-gray-300 text-sm">
        {specs.map((spec, i) => (
          <div key={i} className="px-3">
            {spec}
          </div>
        ))}
      </div>
    </header>
  );
}

// https://www.ikawacoffee.com/pro-sample-roaster-profiles/
export default function Roaster() {
  const [beanData, setBeanData] = useState(null);
  const { name } = useParams<{ name: string }>();

  useEffect(() => {
    if (!name) return;
    getBeanData(name).then(setBeanData);
  }, [name]);

  if (!beanData) return;

  // TODO: find related roast logs for the same bean beanData.specifications[sku, density, altitude, country, local region, global region] in that order
  return (
    <RoasterProvider>
      <div className="flex flex-col gap-2">
        <RoasterLink />

        <BeanHeader beanData={beanData} />

        <RoasterProfiles />

        <RoasterProfilesChart />
        <RoasterProfilesTable />

        {/* <RoasterLog /> */}
      </div>
    </RoasterProvider>
  );
}
