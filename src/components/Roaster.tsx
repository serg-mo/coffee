import React, { useState, useEffect, useMemo } from 'react';
import RoasterLink from './RoasterLink';
import { useParams } from 'react-router-dom';
import { ProcessType, useRoasterProfiles } from '../contexts/RoasterProfilesContext';
import { IkawaProvider } from '../contexts/IkawaContext';
import BeanHeader from './BeanHeader';
import RoasterProfilesTable from './RoasterProfilesTable';
import RoasterProfilesChart from './RoasterProfilesChart';
import BeanShape from '../types/BeanShape';
import { getBeanData } from '../utils/cache';
import AlogShape from '../types/AlogShape';
import RoastLogButton from './RoastLogButton';
import RoastCard from './RoastCard';

// TODO: adjust the roast profile for today's ambient temp, humidity, pressure, and altitude
// NOTE: that's the problem with charting profile vs log, profiles start at 0 and logs warm up and cool down
export default function Roaster({ isPrint }: { isPrint: boolean }) {
  const [beanData, setBeanData] = useState<BeanShape>();
  const [roast, setRoast] = useState<AlogShape | null>(null);

  const { sku } = useParams<{ sku?: string }>();

  const { folder, setFolder } = useRoasterProfiles();

  // TODO: but sku can also come from the bean alone, no roast log
  // TODO: sku of the bean should be the title of the log, (bean requires login)
  useEffect(() => {
    if (!sku) return;
    getBeanData(sku).then(setBeanData); // NOTE: can come back empty
    // TODO: this is where you also setFolder
  }, [sku]);

  useEffect(() => {
    if (!beanData) return;

    // NOTE: RoasterProfilesProvider loads first and only then beanData, so it has to be this way
    // TODO: the problem is that it sets the folder on every render and I only want it once
    // TODO: find roast profiles for the same beanData.specifications[sku, density, process, altitude] in that order
    const initFolder = beanData.specifications['process'].toLowerCase() as ProcessType;
    if (folder !== initFolder && folder !== 'all') {
      setFolder(initFolder ?? 'all'); // must be lowercase
    }
  }, [beanData]);

  // NOTE: label is just RoasterProfilesChart in landscape 4x6
  return isPrint ? (
    <div className="m-auto flex flex-col gap-2 py-2 items-center justify-start h-[4in] w-[6in] overflow-hidden">
      {roast && (
        <header className="flex flex-col gap-1 text-center">
          {/* {beanData && <BeanHeader beanData={beanData} />} */}
          <div className="text-xl font-semibold">{roast.title}</div>
          <RoastCard roast={roast} />
        </header>
      )}
      <RoasterProfilesChart roast={roast} isPrint={isPrint} />
    </div>
  ) : (
    <div className="mx-auto flex flex-col items-center gap-2 p-2 lg:w-4xl max-w-4xl">
      {beanData && <BeanHeader beanData={beanData} />}
      <div className="flex flex-col gap-2 print:gap-0 mx-auto">
        <IkawaProvider>
          <header className="flex flex-col gap-1 text-center text-gray-800 mc-auto mt-2">
            <div className="m-auto flex flex-row justify-center items-center gap-2 print:hidden">
              <RoasterLink />
              <RoastLogButton setRoast={setRoast} />
            </div>
            {roast && <RoastCard roast={roast} />}
          </header>
          <RoasterProfilesChart roast={roast} isPrint={isPrint} />
          <RoasterProfilesTable />
        </IkawaProvider>
      </div>
    </div>
  );
}
