import React from 'react';
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { formatTime } from '../utils/charts';

import { literalEval } from 'py-ast';
import alogData from '../../public/data/roasts/#1_26-11-28_0812.alog';

ChartJS.register(LinearScale, PointElement, LineElement, Tooltip, Legend, Title);

// const fanEvents = [];
// const drumEvents = [];
// for (let i = 0; i < profile.specialevents.length; i++) {
//     const event = {
//         time: profile.specialevents[i],
//         value: profile.specialeventsvalue[i],
//     };

//     switch (profile.specialeventstype[i]) {
//         case 0:
//             fanEvents.push(event);
//             break;
//         case 1:
//             drumEvents.push(event);
//             break;
//     }
// }
// console.log({ fanEvents, drumEvents })

export default function RoasterLog() {
  const profile = literalEval(alogData);
  // TODO: see extraname1, extraname2, extratemp1, extratemp2, extratimex
  const { timex, temp1, temp2 } = profile;
  console.log(profile);

  const borderColor = '#374151';

  const data = {
    labels: timex,
    datasets: [
      {
        label: 'Temp 1',
        data: temp1,
        borderColor,
        pointRadius: 0,
        borderWidth: 1,
      },
      {
        label: 'Temp 2',
        data: temp2,
        borderColor,
        pointRadius: 0,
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
        // max: maxX,
        // afterBuildTicks(axis) {
        //   axis.ticks = allTimes.map(value => ({ value }));
        // },
        ticks: {
          callback: (value: number) => formatTime(value),
          stepSize: 20,
          autoSkip: false,
        },
      },
      y: {
        type: 'linear',
        min: 0,
        // afterBuildTicks(axis) {
        //   axis.ticks = allTemps.map(value => ({ value }));
        // },
        ticks: {
          callback: (value: number) => `${value}C`,
          stepSize: 10,
          autoSkip: false,
        },
      },
    },
  };

  return <Line data={data} options={options} />;
}
