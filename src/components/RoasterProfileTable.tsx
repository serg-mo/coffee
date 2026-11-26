import React from 'react';

type TempPoint = {
  time: number;
  temp: number;
};

type FanPoint = {
  time: number;
  power: number;
};

type DataPoint = TempPoint | FanPoint;

type Props = {
  points: DataPoint[];
};

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

export default function RoasterProfileTable({ points }: Props) {
  const isTemp = points.some((point) => 'temp' in point);

  return (
    <table className="border-collapse text-[10px] text-gray-500">
      <thead>
        <tr className="text-left font-medium uppercase">
          <th className="px-3 py-2">Time</th>
          <th className="px-3 py-2">{isTemp ? 'Temp' : 'Power'}</th>
        </tr>
      </thead>

      <tbody>
        {points.map((point) => (
          <tr key={point.time} className="border-t border-gray-200">
            <td className="px-3 py-1.5 font-mono tabular-nums">{formatTime(point.time)}</td>

            <td className="px-3 py-1.5 font-mono tabular-nums">
              {isTemp ? `${point?.temp}C` : String(point?.power)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
