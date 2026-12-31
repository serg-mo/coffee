import React, { useMemo, useState } from 'react';
import LineChart from './LineChart';
import { useRoasterProfiles } from '../contexts/RoasterProfilesContext';
import AlogShape from '../types/AlogShape';
import { normalizeProfile } from '../utils/roaster';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import { formatSeconds } from '../utils/roaster';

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

function getRor(temps: (number | null)[], timeDelta: number, rawDelta: number) {
  const rawRor = temps.map((temp, i) => {
    const prev = i - timeDelta;
    if (temp === null || prev < 0 || temps[prev] === null) return null;
    return ((temp - temps[prev]!) / timeDelta) * 60;
  });

  return rawRor.map((value, i) => {
    if (value === null) return null;

    const window = rawRor
      .slice(Math.max(0, i - rawDelta), i + 1)
      .filter((v): v is number => v !== null);

    return Math.round(window.reduce((sum, v) => sum + v, 0) / window.length);
  });
}

function getProfileDataset(
  profile: DeviceRoastProfileHome,
  timeOffset: number = 0,
  isActive: boolean,
) {
  // NOTE: just the temps, ignore the fan
  const { name, tempPoints } = normalizeProfile(profile, timeOffset);
  return {
    yAxisID: 'temperature',
    label: name,
    data: tempPoints,
    parsing: {
      xAxisKey: 'time',
      yAxisKey: 'temp',
    },
    borderColor: '#000000',
    pointRadius: 2,
    borderWidth: 1,
    borderDash: isActive ? undefined : [1, 3],
  };
}

export default function RoasterProfilesChart({
  roast,
  isPrint,
}: {
  roast: AlogShape | null;
  isPrint: boolean;
}) {
  // TODO: isPrint should force isCropped with no toggle
  const [isCropped, setIsCropped] = useState(false); // NOTE: crop so that profile timestamps match chart timestamps
  const { profiles, chosenProfileId } = useRoasterProfiles();
  let annotations = {};

  const datasets: any[] = [];

  const firstIncrease = (t: number, i: number, arr: number[]) => i > 10 && t > arr[i - 1];
  const firstZero = (t: number, i: number) => i > 10 && t === 0;
  const firstHundred = (t: number | null, i: number) => i > 10 && t === 100;
  const warmupOffset = roast ? roast.extratemp1[0].findIndex(firstIncrease) : 0; // ~60sec to reach the first TempPoint, when ET = SET
  const cooldownOffset = roast ? roast.extratemp1[1].findIndex(firstZero) - 2 : undefined; // when heat drops to zero
  // console.log({ warmupOffset, cooldownOffset })

  if (roast) {
    // TODO: the working theory for fanPoint power to be out of 255, scaled to 22,500 RPM max
    // temp1 = ET, extratemp1 = [SET, HEAT], extratemp2 = [fan rpm/100, fan percent]
    const { mode, temp1, extratemp1, extratemp2 } = roast;
    // console.log(roast)

    // NOTE: convert temps that were captured in the wrong (F) degrees, C always. remove negatives
    const normalizeTemp = (t: number) =>
      t < 0 ? null : Math.round(mode === 'F' ? ((t - 32) * 5) / 9 : t);
    // NOTE: required shape for line charts, also crop filter
    // const points = (values: (number | null)[]) => values.map((y, x) => x > warmupOffset ? ({ x: x - warmupOffset, y }) : null).filter(Boolean);
    const points = (values: (number | null)[]) =>
      values
        .map((y, x) => ({ x, y })) // x: time, y: temp
        .filter(
          ({ x }) =>
            !isCropped || (x > warmupOffset && (cooldownOffset ? x < cooldownOffset : true)),
        )
        .map(({ x, y }) => ({ x: isCropped ? x - warmupOffset : x, y })); // adjust for the shift

    const etTemps = temp1.map(normalizeTemp);
    const setTemps = extratemp1[0].map(normalizeTemp);
    const ror = getRor(isCropped ? etTemps.slice(warmupOffset, cooldownOffset) : etTemps, 60, 25); // double smooth
    const heat = [
      ...(isCropped ? extratemp1[1].slice(warmupOffset, cooldownOffset) : extratemp1[1]),
    ].map((v) => (v < 0 ? null : Math.round(v))); // 0..100
    // const fan = extratemp2[0].map((v) => (v < 0 ? null : Math.round(v))); // NOTE: 209 is for moving beans
    // TODO: map the fan value in the profile vs actually measured
    // TODO: add annotation when first time heat reaches 100,  heat.findIndex(firstSame) : undefined;

    // TODO: the payload of this annotation is right, but it still renders at the wrong spot
    const maxHeatIndex = heat.findIndex(firstHundred);
    // console.log([heat, maxHeatIndex])
    annotations =
      maxHeatIndex != -1
        ? {
            maxTemp: {
              type: 'line' as const,
              xMin: maxHeatIndex,
              xMax: maxHeatIndex,
              borderWidth: 1,
              label: {
                display: true,
                content: `Max Heat at ${formatSeconds(maxHeatIndex)}`,
                color: '#666666',
                backgroundColor: '#FFFFFF',
                position: 'start' as const,
                padding: 4,
              },
            },
          }
        : {};

    const borderColor = '#3B82F6';

    datasets.push(
      {
        yAxisID: 'temperature',
        label: 'ET',
        data: points(etTemps),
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
      // {
      //   label: 'HEAT',
      //   data: points(heat),
      //   borderColor,
      //   pointRadius: 0,
      //   borderWidth: 1,
      // },
      // {
      //   label: 'FAN',
      //   data: points(fan),
      //   borderColor,
      //   pointRadius: 0,
      //   borderWidth: 1,
      // }
    );

    if (chosenProfileId) {
      // NOTE: chosen profile may not exist if the folder changed
      const chosenProfile = profiles.find((p) => p.id === chosenProfileId);
      if (chosenProfile) {
        datasets.push(getProfileDataset(chosenProfile, isCropped ? 0 : warmupOffset, true));
      }
    }
  } else {
    datasets.push(
      ...profiles.map((profile) => getProfileDataset(profile, 0, profile.id === chosenProfileId)),
    );
  }

  // w-[550px] h-[280px]
  return (
    <div onClick={() => setIsCropped(!isCropped)} className={`${isPrint ? 'w-[550px]' : ''}`}>
      <LineChart
        key={String(isCropped)}
        data={{ datasets }}
        annotations={annotations}
        fontSize={isPrint ? 7 : 11}
      />
    </div>
  );
}
