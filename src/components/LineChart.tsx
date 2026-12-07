import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, LinearScale, PointElement, LineElement, Tooltip } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { formatSeconds, normalizeProfile } from '../utils/roaster';
import annotationPlugin from 'chartjs-plugin-annotation';

ChartJS.register(LineElement, PointElement, LinearScale, Tooltip, annotationPlugin);

ChartJS.defaults.font.family = 'Trebuchet MS';
ChartJS.defaults.font.size = 7;

// Artisan logs work with IKAWA and Aillio
// TODO: drag and drop would be nice here
export default function LineChart({ data }: { data: any }) {
  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          title: (items) => (items.length ? (items[0].dataset.label ?? '') : ''),
          // label: (context) => {
          //     console.log(context)
          //     return `${Math.round(context.parsed.y)}C at ${formatSeconds(Number(context.parsed.x))}`
          // },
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
        // max: maxX,
        // afterBuildTicks(axis) {
        //   axis.ticks = allTimes.map(value => ({ value }));
        // },
        ticks: {
          callback: (value: number) => formatSeconds(value),
          stepSize: 30,
          autoSkip: false,
        },
      },
      // two y axes
      temperature: {
        type: 'linear' as const,
        position: 'left' as const,
        title: {
          display: true,
          text: `Temp (C)`,
        },
        ticks: {
          stepSize: 5,
        },
      },
      ror: {
        type: 'linear' as const,
        position: 'right' as const,
        min: 0, // ignore negatives
        max: 20, // most aggressive RoR that we care about
        title: {
          display: true,
          text: `RoR (C/m)`,
        },
        ticks: {
          stepSize: 2,
        },
        grid: {
          drawOnChartArea: false, // one grid for both scales
        },
      },
    },
  };

  return <Line data={data} options={options} />;
}
