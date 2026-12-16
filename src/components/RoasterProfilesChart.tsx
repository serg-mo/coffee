import React from 'react';
import {
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import { useRoasterProfiles } from '../contexts/RoasterProfilesContext';
import { normalizeProfile } from '../utils/roaster';
import LineChart from './LineChart';

ChartJS.register(Legend, LinearScale, LineElement, PointElement, Tooltip, annotationPlugin);

ChartJS.defaults.font.family = 'Trebuchet MS';
ChartJS.defaults.font.size = 14; // 6 for labels

export default function RoasterProfilesChart({ extraDatasets = [] }: { extraDatasets?: any[] }) {
  const { profiles, chosenProfileId } = useRoasterProfiles();
  if (!profiles.length && !extraDatasets.length) return;

  const datasets = profiles.map((profile) => {
    const { id, name, tempPoints } = normalizeProfile(profile);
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
      borderDash: id === chosenProfileId ? undefined : [1, 3],
    };
  });

  // const allTemps = profiles.flatMap(({ tempPoints }) => tempPoints.map((v) => v.temp));
  // const allTimes = profiles.flatMap(({ tempPoints }) => tempPoints.map((v) => v.time));

  // biggest timestamp from every dataset, Math.max(...profiles.map(({ tempPoints }) => tempPoints.at(-1).time));

  // const annotations = Object.fromEntries(
  //   profiles[0].fanPoints.map(({ time, power }, index) => [
  //     `fan-${index}`,
  //     {
  //       type: 'line' as const,
  //       xMin: time,
  //       xMax: time,
  //       borderWidth: 1,
  //       label: {
  //         display: true,
  //         content: `Fan ${power}`,
  //         color: '#666666',
  //         backgroundColor: '#FFFFFF',
  //         position: 'start' as const,
  //         padding: 4,
  //       },
  //     },
  //   ]),
  // );

  return <LineChart data={{ datasets: [...datasets, ...extraDatasets] }} />;
}
