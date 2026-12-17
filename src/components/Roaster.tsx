import React, { useState, useEffect } from 'react';
import RoasterLink from './RoasterLink';
import { useParams } from 'react-router-dom';
import { RoasterProfilesProvider, ProcessType } from '../contexts/RoasterProfilesContext';
import { IkawaProvider } from '../contexts/IkawaContext';
import RoasterHeader from './RoasterHeader';
import RoasterProfilesTable from './RoasterProfilesTable';
import RoasterProfilesChart from './RoasterProfilesChart';
import RoasterLog from './RoasterLog';
import BeanShape from '../types/BeanShape';
import { getBeanData } from '../utils/cache';
import AlogShape from '../types/AlogShape';

// import DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
// import { normalizeProfile } from '../utils/roaster';
// function scoreProfile(profile: DeviceRoastProfileHome, temps: number[]) {
//   const normalized = normalizeProfile(profile);
//   let error = 0;
//   let count = 0;
//   // NOTE: only check known points of the profile against actual
//   normalized.tempPoints!.forEach(({ time, temp }) => {
//     // NOTE: temps index is assumed to be time in seconds
//     const actual = temps[Math.round(time)];
//     if (actual == null) return;
//     error += (actual - temp) ** 2;
//     count++;
//   });
//   return {
//     ...normalized,
//     score: count ? Math.sqrt(error / count) : Infinity,
//   };
// }

function getRor(temps, timeDelta = 60, rawDelta = 30) {
  const rawRor = temps.map((temp, i) => {
    const prev = i - timeDelta;
    if (prev < 0) return null; // TODO: i < warmupOffset + timeDelta
    return ((temp - temps[prev]) / timeDelta) * 60; // delta temp over delta time, in C/m
  });

  const ror = rawRor.map((value, i) => {
    if (value === null) return null;
    const startIndex = Math.max(0, i - rawDelta);
    const window = rawRor.slice(startIndex, i + 1).filter((v) => v !== null);
    return Math.round(window.reduce((sum, v) => sum + v, 0) / window.length);
  });
  // console.log({ temps, rawRor, ror });

  return ror;
}

function getRoastDatasets(roast: AlogShape, isCropped = false, borderColor = '#3B82F6') {
  // TODO: it takes ~60sec for the roaster to warmup to the initial 150C, so profiles should start with that, because it gets chopped at the end
  // TODO: do my own discretization and rounding
  const { mode, temp1, extratemp1, extratemp2 } = roast;

  // NOTE: convert temps that were captured in the wrong (F) degrees, C always
  const normalizeTemp = (t: number) => Math.round(mode === 'F' ? ((t - 32) * 5) / 9 : t);
  // NOTE: required shape for line charts
  const points = (values: (number | null)[]) => values.map((y, x) => ({ x, y }));

  const firstIncrease = (t, i, arr) => i > 10 && t > arr[i - 1];
  const firstSame = (t, i, arr) => i > 3 * 60 && t == arr[i - 1];
  const warmupOffset = !isCropped ? 0 : extratemp1[0].findIndex(firstIncrease);
  const cooldownOffset = !isCropped ? extratemp1[0].length : extratemp1[0].findIndex(firstSame);
  // console.log({ SET: extratemp1[0], warmupOffset, cooldownOffset });

  const temps = temp1.map(normalizeTemp).slice(warmupOffset, cooldownOffset);
  const setTemps = extratemp1[0].map(normalizeTemp).slice(warmupOffset, cooldownOffset);
  const ror = getRor(temps, 60, 25); // double smooth

  return [
    {
      yAxisID: 'temperature',
      label: 'ET',
      data: points(temps),
      borderColor,
      pointRadius: 0,
      borderWidth: 2,
    },
    {
      yAxisID: 'ror',
      label: 'RoR',
      data: points(ror),
      borderColor,
      pointRadius: 0,
      borderWidth: 2,
      borderDash: [2, 8],
      tension: 0.4, // 0 - straight, 0.5 max
      spanGaps: false,
    },
    {
      yAxisID: 'temperature',
      label: 'SET',
      data: points(setTemps),
      borderColor,
      pointRadius: 0,
      borderWidth: 1,
    },
  ];
}

// TODO: adjust the roast profile for today's ambient temp, humidity, pressure, and altitude
export default function Roaster() {
  const [beanData, setBeanData] = useState<BeanShape | null>(null);
  const [datasets, setDatasets] = useState<any[]>([]);
  const [roast, setRoast] = useState<AlogShape | null>(null);
  const [isCropped, setIsCropped] = useState(false);

  const { sku } = useParams<{ sku?: string }>();

  useEffect(() => {
    if (!roast) return;
    setDatasets(getRoastDatasets(roast, isCropped));
  }, [roast, isCropped]);

  useEffect(() => {
    if (!sku) return;
    getBeanData(sku).then(setBeanData);
  }, [sku]);

  if (sku && !beanData) return;

  // TODO: find roast profiles for the same beanData.specifications[sku, density, altitude, country, local region, global region] in that order
  const initFolder = beanData
    ? (beanData.specifications['process'].toLowerCase() as ProcessType)
    : undefined;

  return (
    <RoasterProfilesProvider initFolder={initFolder}>
      <IkawaProvider>
        <div className="flex flex-col gap-2" onClick={() => setIsCropped(!isCropped)}>
          {beanData && <RoasterHeader beanData={beanData} />}
          <div className="m-auto flex justify-center items-center gap-2 print:hidden">
            <RoasterLink />
            <RoasterLog roast={roast} setRoast={setRoast} />
          </div>

          <RoasterProfilesChart extraDatasets={datasets} />
          <RoasterProfilesTable />
        </div>
      </IkawaProvider>
    </RoasterProfilesProvider>
  );
}
