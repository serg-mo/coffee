import React, { useMemo } from 'react';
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
import type { ChartOptions } from 'chart.js';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';

ChartJS.register(Legend, LinearScale, LineElement, PointElement, Tooltip, annotationPlugin);

ChartJS.defaults.font.family = 'Trebuchet MS';
ChartJS.defaults.font.size = 9;

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);

  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

export default function RoasterProfileChart({ profile }: { profile: DeviceRoastProfileHome }) {
  const { tempPoints, fanPoints } = profile;
  const borderColor = '#374151';

  const datasets = [
    {
      label: 'Temperature',
      data: tempPoints.map(({ time, temp }) => ({
        x: time,
        y: temp,
      })),
      borderColor,
      pointRadius: 1,
      borderWidth: 1,
      tension: 0.3,
    },
  ];

  const annotations = Object.fromEntries(
    fanPoints.map(({ time, power }, index) => [
      `fan-${index}`,
      {
        type: 'line' as const,
        xMin: time,
        xMax: time,
        borderWidth: 1,
        label: {
          display: true,
          content: `Fan ${power}`,
          font: {
            size: 8, // highter than default
          },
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
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          title: (items) => (items.length ? formatTime(Number(items[0].parsed.x)) : ''),
          label: (item) => `${item.parsed.y}°C`,
        },
      },
      annotation: {
        annotations,
      },
    },
    scales: {
      x: {
        type: 'linear',
        min: 0,
        max: tempPoints.at(-1).time,
        ticks: {
          callback: (value) => formatTime(Number(value)),
          stepSize: 30,
        },
      },
      y: {
        type: 'linear',
        min: 100,
        title: {
          display: true,
          text: 'Temperature (°C)',
        },
        ticks: {
          stepSize: 10,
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
