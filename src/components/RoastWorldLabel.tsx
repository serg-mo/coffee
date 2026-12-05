import React, { useState, useRef, useEffect } from 'react';
import BeanShape, { MAX_FLAVOR, MAX_ATTRIBUTE } from '../types/BeanShape';
import RoastWorldShape from '../types/RoastWorldShape';
import moment from 'moment';
import { getBeanData } from '../utils/cache';
import { formatSeconds } from '../utils/roaster';
import RadarChart from './RadarChart';
import { Line } from 'react-chartjs-2';
import annotationPlugin from 'chartjs-plugin-annotation';
import {
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  PointElement,
  LinearScale,
  Tooltip,
} from 'chart.js';

ChartJS.register(Filler, Legend, LineElement, PointElement, LinearScale, Tooltip, annotationPlugin);

ChartJS.defaults.font.family = 'Trebuchet MS';
ChartJS.defaults.font.size = 7;

export function LineChart({
  roast,
  temperature,
  derivative,
}: {
  roast: RoastWorldShape;
  temperature: 'ibtsTemperature' | 'beanTemperature';
  derivative: 'ibtsDerivative' | 'beanDerivative';
}) {
  const formatSecondsIndex = (index: number) =>
    formatSeconds(Math.round(roast.totalRoastTime * (index / (roast[temperature].length - 1))));

  const formatYIndex = (index: number) =>
    `${Math.round(roast[temperature][index])}C at ${Math.round(roast[derivative][index])}C/m`;

  // NOTE: temperature is sampled at 2Hz/1C on Aillio R2 and 10x that on Ikawa Home

  // Map array indices directly to seconds(index * 0.5)
  // const getIndexForSecond = (second: number) => Math.round((second / roast.totalRoastTime) * (roast[temperature].length - 1))
  // const changes = Object.values(roast.actions
  //   .reduce((acc, { type, second, setting }) => {
  //     acc[second] ??= { second, settings: {} };
  //     acc[second].settings[type] = setting;
  //     return acc;
  //   }, {}))
  //   .map(({ second, settings }) =>
  //     `${formatSeconds(second)} ${settings.Power != null ? `P${settings.Power}` : ""} ${settings.Blower != null ? `F${settings.Blower}` : ""}`.trim()
  //   )
  // console.log(changes)

  const events = [
    {
      index: 0,
      label: 'Charge',
      position: 'end',
      yAdjust: -4,
      xAdjust: -3,
      content: [
        `Preheat: ${roast.preheatTemperature}C`,
        `Charge: ${Math.round(roast.drumChargeTemperature)}C`,
      ],
      textAlign: 'left',
    },
    // checked automatically at temp or manually triggered earlier
    { index: roast.indexYellowingStart, label: 'Yellowing' },
    { index: roast.indexFirstCrackStart, label: 'First Crack' },
    {
      index: roast[temperature].length - 1,
      label: 'Drop',
      position: 'end',
      yAdjust: 10,
      xAdjust: -3,
    },
  ] as const;

  // TODO: I also have roast.actions, keyed by timestamp, that tells me when P/F/D changed
  // TODO: https://www.chartjs.org/chartjs-plugin-annotation/latest/guide/types/box.html
  const annotations = Object.fromEntries([
    ...events.map(({ index, label, ...customProps }) => [
      label,
      {
        type: 'line' as const,
        xMin: index,
        xMax: index,
        borderWidth: 1,
        label: {
          display: true,
          // NOTE: array makes this a multi-line label, string is one line
          content: [label, formatYIndex(index)],
          font: {
            size: 8, // highter than default
          },
          color: '#666666',
          backgroundColor: '#FFFFFF',
          position: 'start' as const,
          padding: 4,
          yAdjust: 3,
          ...customProps, // must go last
        },
      },
    ]),
  ]);

  // NOTE: keep global defaults elsewhere
  const borderColor = '#374151';

  const datasets = [
    {
      yAxisID: 'temperature',
      // NOTE: required shape for line charts
      data: roast[temperature].map((value, index) => ({
        x: index,
        y: value,
      })),
      borderColor,
      pointRadius: 0,
      borderWidth: 1,
    },
    {
      yAxisID: 'ror',
      // NOTE: required shape for line charts
      data: roast[derivative].map((value, index) => ({
        x: index,
        y: value,
      })),
      borderColor,
      pointRadius: 0,
      borderWidth: 1,
      borderDash: [1, 3],
      tension: 0.5,
    },
  ];

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    scales: {
      x: {
        type: 'linear' as const,
        min: 0,
        ticks: {
          // NOTE: multiple measurements per second, so given an index, we compute/format seconds
          callback: formatSecondsIndex,
          stepSize: 30,
        },
      },
      // two y axes
      temperature: {
        type: 'linear' as const,
        position: 'left' as const,
        title: {
          display: true,
          text: `${temperature} (C)`,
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
          text: `${derivative} (C/m)`,
        },
        ticks: {
          stepSize: 2,
        },
        grid: {
          drawOnChartArea: false, // one grid for both scales
        },
      },
    },
    animation: false,
    plugins: {
      annotation: {
        annotations,
      },
      legend: {
        display: false,
      },
    },
  };

  return (
    <div className="w-full">
      <Line data={{ datasets }} options={options} />
    </div>
  );
}

export function formatPercent(fraction: number) {
  return `${(100 * fraction).toFixed()}%`;
}

console.assert(formatPercent(0) === '0%');
console.assert(formatPercent(0.5) === '50%');
console.assert(formatPercent(1) === '100%');

export function formatRoastLevel(temp: number): string {
  if (temp < 205) return 'Underdeveloped';
  if (temp < 210) return 'Light'; // City
  if (temp < 215) return 'Medium-Light'; // City+
  if (temp < 220) return 'Medium'; // Full City
  if (temp < 225) return 'Medium-Dark'; // Full City+
  return 'Dark';
}

// NOTE: grid only shows up under "More Settings" > "Print using system dialog".
function RoastLabelHeader({ roast, bean }: { roast: RoastWorldShape; bean: BeanShape }) {
  const yieldPercentage = roast.weightRoasted / roast.weightGreen;

  const dryingPercentage = roast.indexYellowingStart / (roast.ibtsTemperature.length - 1);
  const dryingSeconds = Math.round(dryingPercentage * roast.totalRoastTime);

  const roastingPercentage =
    (roast.indexFirstCrackStart - roast.indexYellowingStart) / (roast.ibtsTemperature.length - 1);
  const roastingSeconds = Math.round(roastingPercentage * roast.totalRoastTime);

  const developingSeconds = roast.totalRoastTime - dryingSeconds - roastingSeconds;
  const developingPercentage = developingSeconds / roast.totalRoastTime;

  const dropTemp = roast.ibtsTemperature[roast.ibtsTemperature.length - 1];

  return (
    <div className="text-center text-[10px] font-bold">
      <div className="text-[22px] text-center leading-tight">
        {bean.specifications?.['country']}: {bean.specifications?.['local region']}
      </div>

      <div className="text-[16px] text-center leading-tight my-2">
        <div>{formatRoastLevel(dropTemp)} Roast</div>
        <div>{moment(roast.dateTime).format('MMM D')}</div>
      </div>

      <div className="grid grid-cols-3">
        <div className="text-left uppercase">{bean.sku}</div>
        <div className="text-center">{bean.specifications?.['process']}</div>
        <div className="text-right">{bean.specifications?.['altitude']}</div>
      </div>

      <div className="grid grid-cols-3">
        <div className="text-left">
          {roast.weightGreen}g in / {roast.weightRoasted}g out
        </div>
        <div className="text-center">
          {formatPercent(yieldPercentage)} yield / {formatPercent(1 - yieldPercentage)} loss
        </div>
        <div className="text-right">
          {roast.ambient}C at {roast.humidity}% ambient
        </div>
      </div>

      <div className="grid grid-cols-3">
        <div className="text-left">
          DRY {formatPercent(dryingPercentage)}{' '}
          {dryingPercentage >= 0.3 && dryingPercentage <= 0.4 ? '✓' : '×'}
        </div>

        <div className="text-center">
          ROAST {formatPercent(roastingPercentage)}{' '}
          {roastingPercentage >= 0.35 && roastingPercentage <= 0.45 ? '✓' : '×'}
        </div>

        <div className="text-right">
          DEVELOP {formatPercent(developingPercentage)}{' '}
          {developingPercentage >= 0.15 && developingPercentage <= 0.25 ? '✓' : '×'}
        </div>
      </div>
    </div>
  );
}

// http://localhost:8080/label/lmMqWqKR7hYYnZtQRFEF5
function RoastWorldLabel({ roast }: { roast: RoastWorldShape }) {
  const [bean, setBean] = useState<BeanShape | null>(null);
  const [isBts, setIsBts] = useState(true);
  const requested = useRef(false);

  useEffect(() => {
    if (!roast.beanName || requested.current) return;

    requested.current = true;

    getBeanData(roast.beanName).then(setBean).catch(console.error);
  }, [roast]);

  if (!requested.current || !bean) return null;

  const attributeData = {
    labels: Object.keys(bean['attributes'] || {}),
    datasets: [
      {
        label: bean.sku,
        data: Object.values(bean['attributes']),
        borderWidth: 1,
        borderColor: '#374151',
        pointRadius: 0,
      },
    ],
  };

  const flavorData = {
    labels: Object.keys(bean['flavors'] || {}),
    datasets: [
      {
        label: bean.sku,
        data: Object.values(bean['flavors']),
        borderWidth: 1,
        borderColor: '#374151',
        pointRadius: 0,
      },
    ],
  };

  return (
    <div className="h-[6in] w-[4in] overflow-hidden flex flex-col gap-2 mx-auto">
      <RoastLabelHeader roast={roast} bean={bean} />

      <div className="w-full flex flex-row justify-between items-center m-auto">
        <div className="w-1/2">
          <RadarChart data={attributeData} max={MAX_ATTRIBUTE} fontSize={10} />
        </div>
        <div className="w-1/2">
          <RadarChart data={flavorData} max={MAX_FLAVOR} fontSize={10} />
        </div>
      </div>

      <div className="cursor-pointer" onClick={() => setIsBts(!isBts)}>
        {/* {isBts ? (
          <LineChart roast={roast} temperature="ibtsTemperature" derivative="ibtsDerivative" />
        ) : (
          <LineChart roast={roast} temperature="beanTemperature" derivative="beanDerivative" />
        )} */}
      </div>
    </div>
  );
}

export default function RoastWorldLabelWrapper({ id }: { id: string }) {
  const [roast, setRoast] = useState<RoastWorldShape | null>(null);

  useEffect(() => {
    if (!id) return;

    // roastworld.com
    fetch(`/roasts/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(setRoast)
      .catch(console.error);
  }, [id]);

  if (!roast) return;

  return <RoastWorldLabel roast={roast} />;
}
