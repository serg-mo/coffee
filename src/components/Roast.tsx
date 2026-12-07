import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getRoast } from '../utils/cache';
import LineChart from './LineChart';
import { normalizeProfile } from '../utils/roaster';
import { RoasterProfilesProvider, useRoasterProfiles } from '../contexts/RoasterProfilesContext';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';

function scoreProfile(profile: DeviceRoastProfileHome, temps: number[]) {
  const normalized = normalizeProfile(profile);

  let error = 0;
  let count = 0;

  // NOTE: only check known points of the profile against actual
  normalized.tempPoints!.forEach(({ time, temp }) => {
    // NOTE: temps index is assumed to be time in seconds
    const actual = temps[Math.round(time)];
    if (actual == null) return;
    error += (actual - temp) ** 2;
    count++;
  });

  return {
    ...normalized,
    score: count ? Math.sqrt(error / count) : Infinity,
  };
}

function RoastInner({ roast }: { roast: any }) {
  const { profiles } = useRoasterProfiles();

  // NOTE: roast [beans, density, computed, devices, etypes]
  // temp1 is Env/Exhaust Temp (ET)
  // temp2 is NOT Rate of Rise (Delta ET), it must be computed
  // SET point matches ET perfectly until cooldown, which is automatic
  // rpm is monitored, drum is not
  // Artisan datasets: ET, delta ET, SET, RPM, Fan, Drum
  // I only care about the temp and Ror, which I compute myself

  // NOTE: convert temps that were captured in the wrong (F) degrees, C always
  const normalizeTemp = (t: number) => Math.round(roast.mode === 'F' ? ((t - 32) * 5) / 9 : t);

  const temps = roast.temp1.map(normalizeTemp); // NOTE: temp2 is always 0C (32F)
  const labels = roast.timex.map(Math.round);

  const matches = profiles.map((p) => scoreProfile(p, temps)).sort((a, b) => a.score - b.score);
  const closestProfile = matches[0];
  // console.log(`Closest profile: ${closestProfile?.name} Error: ${closestProfile?.score}`);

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

      // {
      //   // SET temp is almost the same as ET temp, both are behind profile by ~30 sec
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
      {
        yAxisID: 'temperature',
        label: closestProfile.name,
        data: closestProfile.tempPoints,
        parsing: {
          xAxisKey: 'time',
          yAxisKey: 'temp',
        },
        borderColor: '#000000',
        pointRadius: 2,
        borderWidth: 1,
      },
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
