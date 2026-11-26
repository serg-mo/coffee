import React from 'react';
import DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

export default function RoasterProfileTable({ profiles }: { profiles: DeviceRoastProfileHome[] }) {
  return (
    <div className="flex flex-wrap items-start justify-center gap-6">
      {profiles.map((profile) => (
        <div key={profile.id} className="max-w-20">
          <h3 className="text-[10px] font-medium text-gray-800 truncate">{profile.name}</h3>

          <div className="w-full flex items-start justify-between gap-2 text-[6px]">
            {/* Temperature */}
            <table className="border-collapse">
              <thead>
                <tr className="text-left font-medium uppercase">
                  <th className="py-0.5 pr-1">Time</th>
                  <th className="py-0.5">Temp</th>
                </tr>
              </thead>
              <tbody>
                {profile.tempPoints.map((point) => (
                  <tr key={point.time} className="border-t border-gray-200 font-mono tabular-nums">
                    <td className="py-0.5 pr-1">{formatTime(point.time)}</td>
                    <td className="py-0.5">{point.temp}C</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Fan */}
            <table className="border-collapse">
              <thead>
                <tr className="text-left font-medium uppercase">
                  <th className="py-0.5 px-1">Time</th>
                  <th className="py-0.5 px-1">Fan</th>
                </tr>
              </thead>
              <tbody>
                {profile.fanPoints.map((point) => (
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
