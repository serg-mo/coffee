import React, { useEffect, useState } from 'react';
import { getRoast, getProfile } from '../utils/cache';
import LineChart from './LineChart';
import { normalizeProfile } from '../utils/roaster';

export default function Roast() {
  const [profile, setProfile] = useState<any | null>(null);
  const [roast, setRoast] = useState<any | null>(null); // TODO: make alog shape
  // const { name } = useParams<{ name: string }>();
  const name = '2_26-12-05_1300';

  useEffect(() => {
    if (!name) return;

    getRoast(name).then(setRoast).catch(console.error);

    // TODO: roast should know its own profile + bean name, see metadata field
    getProfile('washed/Espresso Medium +++').then(setProfile).catch(console.error);
  }, [name]);

  console.log({ roast, profile });
  if (!roast || !profile) return;

  // NOTE: roast [beans, density, computed, devices, etypes]
  // temp1 is Env/Exhaust Temp (ET)
  // temp2 is NOT Rate of Rise (Delta ET), it must be computed
  // SET point matches ET perfectly until cooldown, which is automatic
  // rpm is monitored, drum is not
  // Artisan datasets: ET, delta ET, SET, RPM, Fan, Drum
  // I only care about the temp and Ror, which I compute myself

  // NOTE: convert temps that were captured in the wrong degrees
  const temps = roast.temp1.map((t: number) =>
    Math.round(roast.mode === 'F' ? ((t - 32) * 5) / 9 : t),
  );
  const labels = roast.timex.map(Math.round);

  console.log(profile);
  const { name: profileName, tempPoints } = normalizeProfile(profile);

  const ror = temps.map((temp: number, i: number) => {
    const deltaSpan = 30; // seconds
    if (i < deltaSpan) return null;
    const j = i - deltaSpan;
    return ((temp - temps[j]) / deltaSpan) * 60;
  });
  console.log({ labels, temps, ror });

  // NOTE: keep global defaults elsewhere
  const borderColor = '#374151';

  // NOTE: yAxisID is required for all datasets
  const data = {
    labels,
    datasets: [
      {
        yAxisID: 'temperature',
        label: 'ET',
        // NOTE: required shape for line charts
        data: temps.map((value, index) => ({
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
      {
        yAxisID: 'temperature',
        label: profileName,
        data: tempPoints,
        parsing: {
          xAxisKey: 'time',
          yAxisKey: 'temp',
        },
        borderColor: '#000000',
        pointRadius: 2,
        borderWidth: 1,
      },
      // {
      //   label: 'SET',
      //   yAxisID: 'temperature',
      //   data: extratemp1[0].map((value, i) => ({
      //     x: extratimex[0][i],
      //     y: value,
      //   })),
      //   borderColor: '#dc2626',
      //   pointRadius: 0,
      //   borderWidth: 1,
      // }
    ],
  };

  // TODO: the plan is to reconstruct the reference profile values from the log
  // console.log("reference profile", profile);
  return <LineChart data={data} />;
}
