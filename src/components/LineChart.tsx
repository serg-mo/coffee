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
export default function LineChart({
  labels,
  temps,
  profile,
}: {
  labels: number[];
  temps: number[];
  profile: any;
}) {
  const ror = temps.map((temp: number, i: number) => {
    const deltaSpan = 30; // seconds
    if (i < deltaSpan) return null;
    const j = i - deltaSpan;
    return ((temp - temps[j]) / deltaSpan) * 60;
  });
  // console.log({ labels, temps, ror })
  const { name, tempPoints } = normalizeProfile(profile);

  // NOTE: keep global defaults elsewhere
  const borderColor = '#374151';

  const data = {
    labels,
    datasets: [
      {
        yAxisID: 'temperature',
        label: 'ET',
        // NOTE: required shape for line charts
        data: temps.map((value, index) => ({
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
      {
        label: name,
        data: tempPoints,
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
