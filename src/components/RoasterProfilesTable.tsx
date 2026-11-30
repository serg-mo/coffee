import React from 'react';
import { useRoaster } from '../contexts/RoasterContext';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import { formatTime } from '../utils/charts';

function RoasterProfile({ profile }: { profile: DeviceRoastProfileHome }) {
  const { name, tempPoints, fanPoints } = profile;
  const { chosenProfileName, setChosenProfileName } = useRoaster();

  return (
    <div
      onClick={() => setChosenProfileName(name)}
      className={`w-40 mb-2 break-inside-avoid cursor-pointer border rounded ${name === chosenProfileName ? 'border-gray-500' : 'border-gray-200'}`}
    >
      <div className="text-s font-medium truncate bg-gray-200 rounded-t p-1" title={name}>
        {name}
      </div>

      <div className="flex items-start justify-between gap-2 text-[8px] p-2">
        <table className="border-collapse">
          <thead>
            <tr className="font-medium uppercase">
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
            <tr className="font-medium uppercase">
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
  );
}

export default function RoasterProfilesTable() {
  const { profiles } = useRoaster();
  if (!profiles.length) return;

  return (
    <div className="columns-5 gap-2">
      {profiles.map((profile) => (
        <RoasterProfile profile={profile} key={profile.name} />
      ))}
    </div>
  );
}
