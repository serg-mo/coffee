import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getRoast } from '../utils/cache';
import LineChart from './LineChart';
import { normalizeProfile } from '../utils/roaster';
import { RoasterProfilesProvider, useRoasterProfiles } from '../contexts/RoasterProfilesContext';

function RoastInner({ roast }: { roast: any }) {
  const { profiles, chosenProfileId } = useRoasterProfiles();

  // NOTE: roast [beans, density, computed, devices, etypes]
  // temp1 is Env/Exhaust Temp (ET)
  // temp2 is NOT Rate of Rise (Delta ET), it must be computed
  // SET point matches ET perfectly until cooldown, which is automatic
  // rpm is monitored, drum is not
  // Artisan datasets: ET, delta ET, SET, RPM, Fan, Drum
  // I only care about the temp and Ror, which I compute myself

  // NOTE: convert temps that were captured in the wrong (F) degrees, C always
  const normalizeTemp = (t: number) => Math.round(roast.mode === 'F' ? ((t - 32) * 5) / 9 : t);

  const temps = roast.temp1.map(normalizeTemp); // NOTE: temp2 is 0C
  const labels = roast.timex.map(Math.round);

  const ror = temps.map((temp: number, i: number) => {
    const deltaSpan = 60; // seconds
    if (i < deltaSpan) return null;
    const j = i - deltaSpan;
    return ((temp - temps[j]) / deltaSpan) * 60; // change in temp per minute
  });
  // console.log({ labels, temps, ror });

  // NOTE: keep global defaults elsewhere
  const borderColor = '#374151';
  const maxX = 0; // Math.max(...profile.tempPoints.map(({ time }) => Math.round(time / 10))) // NOTE: 10Hz
  // console.log(maxX)

  // NOTE: yAxisID is required for all datasets
  const data = {
    labels,
    datasets: [
      {
        yAxisID: 'temperature',
        label: 'ET',
        // NOTE: required shape for line charts
        data: temps.map((value: number, index: number) => ({
          x: index,
          y: value,
        })),
        borderColor,
        pointRadius: 0,
        borderWidth: 1,
      },
      {
        yAxisID: 'ror',
        label: 'Ror',
        // NOTE: required shape for line charts
        data: ror.map((value, index) => ({
          x: index,
          y: value,
        })),
        borderColor,
        pointRadius: 0,
        borderWidth: 1,
        borderDash: [1, 3],

        tension: 0.4,
        cubicInterpolationMode: 'monotone',
        spanGaps: false,
      },

      // SET temp is the same as ET temp, and both are behind profile by 30 sec
      // TODO: try to reconstruct the reference profile based on
      // {
      //   yAxisID: 'temperature',
      //   label: 'SET',
      //   data: roast.extratemp1[0].map((value: number, index: number) => ({
      //     x: index,
      //     y: normalizeTemp(value),
      //   })),
      //   borderColor,
      //   pointRadius: 0, // too many points
      //   borderWidth: 1,
      // },
      // ...profiles.map((profile) => {
      //   const { id, name, tempPoints } = normalizeProfile(profile);
      //   return {
      //     label: name,
      //     data: tempPoints,
      //     parsing: {
      //       xAxisKey: 'time',
      //       yAxisKey: 'temp',
      //     },
      //     borderColor: '#000000',
      //     pointRadius: 2,
      //     borderWidth: 1,
      //     borderDash: id === chosenProfileId ? undefined : [1, 3],
      //   };
      // }),
    ],
  };
  // console.log(data)

  return <LineChart data={data} maxX={maxX} />;
}

export default function Roast() {
  const { name } = useParams<{ name: string }>();
  const [roast, setRoast] = useState<any | null>(null); // TODO: make alog shape

  useEffect(() => {
    if (!name) return;
    getRoast(name).then(setRoast).catch(console.error);
  }, [name]);

  if (!roast) return <div>Must provide roast file name</div>;

  return (
    <RoasterProfilesProvider>
      <RoastInner roast={roast} />
    </RoasterProfilesProvider>
  );
}
