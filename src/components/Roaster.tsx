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

// TODO: it would be nice to have a standard profile of the same length, say 10 min
// TODO: there is a max temp ceiling of 230-240C and that's where we always end up
// TODO: starting temp + the inflection point cand change e.g., 230C at 4:45
// TODO: 140..240C in 10 min is ~10C/min, which is a reasonable baseline with no inflection
// TODO: the problem with 1/2lb samples is that they are sometimes not listed
// TODO: so I have to buy my own and the smallest amount is 1lb, which is ~6 roast batches
// TODO: that's my runway to dial in the roast profile to end up with 50-59A (SCA Medium)
// TODO: I can also shrink the time to the inflection point, so more dev time

// TODO: fan=200 in profile looks like 122 in extratemp2[0] and 78 in extratemp2[1]
// TODO: fan probably maxes out at 255, e.g., 200 / 255 = 78%
// TODO: IKAWA settings measure extratemp2 is x/100, so 122 is 12,200 RPM
// TODO: fan config is a fraction 60..100% that maps to 22,500 RPM max on the blower
// TODO: 60% (153/255) is 13,500 RPM, 70% (178/255) is 15,750 RPM, 80% (180/255) is 18,000 RPM, 90% (229) is 20,250 RPM
// TODO: 93% (236/255) is for moving roasted beans, 20,900 RPM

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

  // console.log(roast)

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
      <div className="flex flex-col gap-2 print:gap-0 w-full">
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
