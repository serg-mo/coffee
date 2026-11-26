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
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';

ChartJS.register(Legend, LinearScale, LineElement, PointElement, Tooltip, annotationPlugin);

ChartJS.defaults.font.family = 'Trebuchet MS';
ChartJS.defaults.font.size = 6;

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);

  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

export default function RoasterProfileChart({ profiles }: { profiles: DeviceRoastProfileHome[] }) {
  const borderColor = '#374151';

  const datasets = profiles.map(({ name, tempPoints }, index) => ({
    label: name,
    data: tempPoints,
    parsing: {
      xAxisKey: 'time',
      yAxisKey: 'temp',
    },

    borderColor,
    pointRadius: 1,
    borderWidth: 1,
    borderDash: index === 0 ? undefined : [1, 3],
  }));

  const allTemps = profiles.flatMap(({ tempPoints }) => tempPoints.map((v) => v.temp));
  const allTimes = profiles.flatMap(({ tempPoints }) => tempPoints.map((v) => v.time));

  // biggest timestamp from every dataset
  const maxX = Math.max(...profiles.map(({ tempPoints }) => tempPoints.at(-1).time));

  const annotations = Object.fromEntries(
    profiles[0].fanPoints.map(({ time, power }, index) => [
      `fan-${index}`,
      {
        type: 'line' as const,
        xMin: time,
        xMax: time,
        borderWidth: 1,
        label: {
          display: true,
          content: `Fan ${power}`,
          color: '#666666',
          backgroundColor: '#FFFFFF',
          position: 'start' as const,
          padding: 4,
        },
      },
    ]),
  );

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    layout: {
      // squeeze in, so it looks more curvy
      padding: {
        left: 40,
        right: 40,
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          title: (items) => (items.length ? (items[0].dataset.label ?? '') : ''),
          label: (context) => `${context.parsed.y}C at ${formatTime(Number(context.parsed.x))}`,
        },
      },
      annotation: {
        // annotations,
      },
    },
    scales: {
      x: {
        type: 'linear',
        min: 0,
        max: maxX,
        // afterBuildTicks(axis) {
        //   axis.ticks = allTimes.map(value => ({ value }));
        // },
        ticks: {
          callback: (value) => formatTime(value),
          stepSize: 20,
          autoSkip: false,
        },
      },
      y: {
        type: 'linear',
        min: 100,
        // afterBuildTicks(axis) {
        //   axis.ticks = allTemps.map(value => ({ value }));
        // },
        ticks: {
          callback: (value) => `${value}C`,
          stepSize: 10,
          autoSkip: false,
        },
      },
    },
  };

  return (
    <div className="w-full">
      <Line data={{ datasets }} options={options} />
    </div>
  );
}
