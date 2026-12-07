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
import { Line } from 'react-chartjs-2';
import { useRoasterProfiles } from '../contexts/RoasterProfilesContext';
import { formatSeconds, normalizeProfile } from '../utils/roaster';

ChartJS.register(Legend, LinearScale, LineElement, PointElement, Tooltip, annotationPlugin);

ChartJS.defaults.font.family = 'Trebuchet MS';
ChartJS.defaults.font.size = 14; // 6 for labels

export default function RoasterProfilesChart() {
  const { profiles, chosenProfileId } = useRoasterProfiles();
  if (!profiles.length) return;

  const datasets = profiles.map((profile) => {
    const { id, name, tempPoints } = normalizeProfile(profile);
    return {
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

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    animation: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          title: (items) => (items.length ? (items[0].dataset.label ?? '') : ''),
          label: (context) => `${context.parsed.y}C at ${formatSeconds(Number(context.parsed.x))}`,
        },
      },
      annotation: {
        // annotations,
      },
    },
    scales: {
      // NOTE: fixed scales for easy comparison, match stepSize to square the grid
      x: {
        type: 'linear',
        min: 0,
        max: 680,
        // afterBuildTicks(axis) {
        //   axis.ticks = allTimes.map(value => ({ value }));
        // },
        ticks: {
          callback: (value: number) => formatSeconds(value),
          stepSize: 20, // aim for square grid
          autoSkip: false,
          font: {
            size: 10,
          },
        },
      },
      y: {
        type: 'linear',
        min: 100, // NOTE: Maillard starts at 140-150C
        max: 270, // NOTE: medium roast is around 215C
        // afterBuildTicks(axis) {
        //   axis.ticks = allTemps.map(value => ({ value }));
        // },
        ticks: {
          callback: (value: number) => `${value}C`,
          stepSize: 10, // aim for square grid
          autoSkip: false,
          font: {
            size: 10,
          },
        },
      },
    },
  };

  return <Line data={{ datasets }} options={options} />;
}
