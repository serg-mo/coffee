import React, { useState } from 'react';
import LineChart from './LineChart';
import { normalizeProfile } from '../utils/roaster';
import { RoasterProfilesProvider, useRoasterProfiles } from '../contexts/RoasterProfilesContext';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import { literalEval } from 'py-ast';
import AlogShape from '../types/AlogShape';

// TODO: make this a lookup table, https://vacbrewcoffee.com/cdn/shop/articles/when-describing-your-roast-levels-what-convention-do-you-use-v0-uvdj4yir2sce1_jpeg_47f63c37-2703-4ff4-aebf-6de994fc7139.webp?v=1777953277
// NOTE: roaster just for picking a roast profile, roast is for viewing the log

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

function RoastInner({ roast }: { roast: AlogShape }) {
  const { profiles } = useRoasterProfiles();
  // console.log(roast)

  // NOTE: convert temps that were captured in the wrong (F) degrees, C always
  const normalizeTemp = (t: number) => Math.round(roast.mode === 'F' ? ((t - 32) * 5) / 9 : t);

  const temps = roast.temp1.map(normalizeTemp);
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

  return <LineChart data={data} />;
}

export default function Roast() {
  const [roast, setRoast] = useState<any | null>(null);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const roast = literalEval(reader.result as string);
      setRoast(roast);
    };
    reader.readAsText(file);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    const file = event.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  if (!roast)
    return (
      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        className="flex items-center justify-center min-h-48 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 cursor-pointer"
      >
        <label className="flex flex-col items-center justify-center w-full h-full min-h-48 cursor-pointer">
          <span className="font-medium text-gray-700">Drag & Drop .alog file</span>
          <input
            type="file"
            accept=".alog"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
        </label>
      </div>
    );

  return (
    <RoasterProfilesProvider>
      <RoastInner roast={roast} />
    </RoasterProfilesProvider>
  );
}
