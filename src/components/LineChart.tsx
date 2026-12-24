import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  Legend,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { formatSeconds } from '../utils/roaster';
import annotationPlugin from 'chartjs-plugin-annotation';

ChartJS.register(Legend, LinearScale, LineElement, PointElement, Tooltip, annotationPlugin);

ChartJS.defaults.font.family = 'Trebuchet MS';

export default function LineChart({
  data,
  annotations,
  fontSize,
}: {
  data: any;
  annotations: any;
  fontSize: number;
}) {
  ChartJS.defaults.font.size = fontSize; // NOTE: must be set this way

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    animation: false as const,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          title: (items: any[]) => (items.length ? (items[0].dataset.label ?? '') : ''),
          label: (context: any) => `${context.parsed.y} at ${formatSeconds(context.parsed.x)}`, // sometimes its degrees and sometimes not
        },
      },
      annotation: {
        annotations,
      },
    },
    scales: {
      // NOTE: fixed scales for easy comparison, match stepSize to square the grid
      x: {
        type: 'linear' as const,
        // min: 0,
        ticks: {
          callback: (value: number) => formatSeconds(value),
          stepSize: 15, // 10-15 seconds, aim for square grid
          autoSkip: false,
        },
      },
      // two y axes
      temperature: {
        type: 'linear' as const,
        position: 'left' as const,
        // min: 100, // NOTE: Maillard starts at 140-150C BT, ~200C ET
        ticks: {
          callback: (value: number) => `${value}C`,
          stepSize: 10, // aim for square grid
          autoSkip: false,
        },
      },
      ror: {
        display: data.datasets.some((d: any) => d.yAxisID === 'ror'),
        type: 'linear' as const,
        position: 'right' as const,
        min: 0, // ignore negatives
        max: 20, // most aggressive RoR that we care about
        ticks: {
          callback: (value: number) => `${value}C/m`,
          stepSize: 1,
        },
        grid: {
          drawOnChartArea: false, // one grid for both scales
        },
      },
    },
  };

  return <Line data={data} options={options} />;
}
