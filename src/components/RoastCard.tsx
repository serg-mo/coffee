import React from 'react';
import { literalEval } from 'py-ast';
import AlogShape from '../types/AlogShape';
import { GrDocumentPerformance } from 'react-icons/gr';
import moment from 'moment';

// Specialty Coffee Association (SCA) Roast Color Classification System
const SCA_COLOR_MAP: Record<number, string> = {
  90: 'Extremely Light',
  80: 'Very Light',
  70: 'Light',
  60: 'Medium Light',
  50: 'Medium', // goal
  40: 'Medium Dark',
  30: 'Dark',
  0: 'Very Dark',
};

function formatRoastLevel(
  whole_color: number,
  ground_color: number,
  thresholds: Record<number, string>,
) {
  whole_color = Math.round(whole_color);
  ground_color = Math.round(ground_color);

  const avgColor = ground_color ? Math.round((whole_color + ground_color) / 2) : whole_color;

  // NOTE: must be sorted desc
  const keys = Object.keys(thresholds)
    .map(Number)
    .sort((a, b) => b - a);

  const key = keys.find((minTemp) => avgColor >= minTemp);
  if (key === undefined) return 'Burnt';

  // NOTE: assumed "color_system": "Agtron"
  return `${ground_color ? `${whole_color}/${ground_color}` : whole_color}A (${thresholds[key]})`;
}

function formatDensity([weight, weightUnit, volume, volumeUnit]: [number, string, number, string]) {
  // NOTE: assumes [Units] densityvolume = l, densityweight = g
  return `${weight}${weightUnit}/${volumeUnit}`.toLocaleLowerCase();
}

// console.assert(formatDensity([700, 'g', 1, 'l']) === '700g/l');
// console.assert(formatDensity([200, 'g', 1, 'L']) === '720g/L');
// console.assert(formatDensity([0.71, 'kg', 1, 'L']) === '0.71kg/L');

export default function RoastCard({ roast }: { roast: AlogShape }) {
  // NOTE: assumed "color_system": "Agtron"
  const {
    ambient_humidity,
    ambient_pressure,
    ambientTemp,
    density,
    ground_color,
    roastisodate,
    roasttime,
    whole_color,
    // title, bean requires a login
  } = roast;
  // console.log(roast)

  const ambientProps = [
    ['Temp', ambientTemp, 'C'],
    ['Humidity', ambient_humidity, '%'],
    ['Pressure', ambient_pressure, 'hPa'],
  ].filter(([_title, value]) => typeof value === 'number' && value > 0);

  return (
    <div className="flex items-center justify-between divide-x divide-gray-300 text-xs font-semibold mx-auto">
      <div className="text-center py-1 px-2">
        <div className="text-gray-500">Date Time</div>
        <div className="text-gray-800">
          {moment(`${roastisodate} ${roasttime}`).format('ddd, MMM D h:mmA')}
        </div>
      </div>

      {density > 0 && (
        <div className="text-center py-1 px-2">
          <div className="text-gray-500">Density</div>
          <div className="text-gray-800">{formatDensity(density)}</div>
        </div>
      )}

      {/* TODO: make the title hide, unless hovered */}
      <div className="flex gap-2 text-center py-1 px-2">
        {ambientProps.map(([title, value, unit]) => (
          <div key={title}>
            <div className="text-gray-500">{title}</div>
            <div className="text-gray-800">
              {value}
              {unit}
            </div>
          </div>
        ))}
      </div>

      <div className="text-center py-1 px-2">
        <div className="text-gray-500">Roast Level</div>
        <div className="text-gray-800">
          {formatRoastLevel(whole_color, ground_color, SCA_COLOR_MAP)}
        </div>
      </div>
    </div>
  );
}
