import React from 'react';
import DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import { useRoaster } from './Roaster';

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

export default function RoasterProfileTable() {
  const { profiles, deviceProfileName, chosenProfileName, setChosenProfileName } = useRoaster();
  if (!profiles.length) return;

  return (
    <div className="flex flex-wrap items-start justify-center gap-6">
      {profiles.map(({ name, tempPoints, fanPoints }) => (
        <div
          key={name}
          className={`max-w-24 ${name === deviceProfileName ? 'bg-gray-100' : ''} ${name === chosenProfileName ? 'border border-1 border-gray-500' : ''}`}
          onClick={() => setChosenProfileName(name)}
        >
          <div className="text-[10px] font-medium truncate" title={name}>
            {name}
          </div>

          <div className="w-full flex items-start justify-between gap-2 text-[6px]">
            <table className="border-collapse">
              <thead>
                <tr className="text-left font-medium uppercase">
                  <th className="py-0.5 pr-1">Time</th>
                  <th className="py-0.5">Temp</th>
                </tr>
              </thead>
              <tbody>
                {tempPoints.map((point) => (
                  <tr key={point.time} className="border-t border-gray-200 font-mono tabular-nums">
                    <td className="py-0.5 pr-1">{formatTime(point.time)}</td>
                    <td className="py-0.5">{point.temp}C</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <table className="border-collapse">
              <thead>
                <tr className="text-left font-medium uppercase">
                  <th className="py-0.5 px-1">Time</th>
                  <th className="py-0.5 px-1">Fan</th>
                </tr>
              </thead>
              <tbody>
                {fanPoints.map((point) => (
                  <tr key={point.time} className="border-t border-gray-200 font-mono tabular-nums">
                    <td className="py-0.5 px-1">{formatTime(point.time)}</td>
                    <td className="py-0.5 px-1">{point.power}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
