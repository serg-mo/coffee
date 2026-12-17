import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, LinearScale, PointElement, LineElement, Tooltip } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { formatSeconds } from '../utils/roaster';
import annotationPlugin from 'chartjs-plugin-annotation';

ChartJS.register(LineElement, PointElement, LinearScale, Tooltip, annotationPlugin);

ChartJS.defaults.font.family = 'Trebuchet MS';
ChartJS.defaults.font.size = 14; // 6 for labels

export default function LineChart({ data }: { data: any }) {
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
          label: (context) => `${context.parsed.y} at ${formatSeconds(context.parsed.x)}`,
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
        // min: 0,
        ticks: {
          callback: (value: number) => formatSeconds(value),
          stepSize: 15, // 10-15 seconds, aim for square grid
          autoSkip: false,
          font: {
            size: 10,
          },
        },
      },
      // two y axes
      temperature: {
        type: 'linear' as const,
        position: 'left' as const,
        // min: 100, // NOTE: Maillard starts at 140-150C BT
        max: 270, // NOTE: medium roast is around 215C BT
        title: {
          display: true,
          text: `Temp (C)`,
        },
        ticks: {
          callback: (value: number) => `${value}C`,
          stepSize: 10, // aim for square grid
          autoSkip: false,
          font: {
            size: 10,
          },
        },
      },
      ror: {
        display: data.datasets.some((dataset) => dataset.yAxisID === 'ror'),
        type: 'linear' as const,
        position: 'right' as const,
        min: 0, // ignore negatives
        max: 20, // most aggressive RoR that we care about
        title: {
          display: true,
          text: `RoR (C/m)`,
        },
        ticks: {
          stepSize: 1,
          font: {
            size: 10,
          },
        },
        grid: {
          drawOnChartArea: false, // one grid for both scales
        },
      },
    },
  };

  return <Line data={data} options={options} />;
}
