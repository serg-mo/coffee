import React from 'react';
import { useRoasterProfiles } from '../contexts/RoasterProfilesContext';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import { formatSeconds, normalizeProfile } from '../utils/roaster';
import useIkawa from '../contexts/IkawaContext';
import { FaFileUpload } from 'react-icons/fa';

export default function RoasterProfileCard({ profile }: { profile: DeviceRoastProfileHome }) {
  const { id, name, tempPoints, fanPoints, cooldownFan } = normalizeProfile(profile);
  const { chosenProfileId, setChosenProfileId } = useRoasterProfiles();
  const { isConnected, profile: deviceProfile, setDeviceProfile } = useIkawa();

  const className = `w-40 mb-2 break-inside-avoid cursor-pointer border rounded ${id === chosenProfileId ? 'border-gray-500' : 'border-gray-200'} ${deviceProfile?.id === id ? 'bg-gray-100' : ''}`;

  return (
    <div onMouseOver={() => setChosenProfileId(id)} className={className}>
      <header className="flex items-center justify-between gap-3 w-full p-1 bg-gray-200 rounded-t">
        <div className="text-s font-medium text-gray-700 truncate" title={name}>
          {name}
        </div>

        {isConnected && (
          <button
            onClick={() => setDeviceProfile(profile)}
            disabled={deviceProfile?.id === profile?.id}
            className="shrink-0 p-1.5 rounded-md text-gray-600 disabled:text-gray-300 disabled:cursor-not-allowed"
            title="Upload to roaster"
          >
            <FaFileUpload size={18} />
          </button>
        )}
      </header>

      <div className="flex items-start justify-between gap-2 text-[8px] p-2">
        <table className="border-collapse font-mono tabular-nums">
          <thead>
            <tr className="font-medium uppercase">
              <th className="py-0.5 pr-1">Time</th>
              <th className="py-0.5">Temp</th>
            </tr>
          </thead>
          <tbody>
            {tempPoints.map((point) => (
              <tr key={point.time} className="border-t border-gray-200">
                <td className="py-0.5 pr-1">{formatSeconds(point.time)}</td>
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
              <tr key={point.time} className="border-t border-gray-200">
                <td className="py-0.5 px-1">{formatSeconds(point.time)}</td>
                <td className="py-0.5 px-1">{point.power}</td>
              </tr>
            ))}
            {typeof cooldownFan === 'object' && (
              <tr className="border-t border-gray-200 bg-gray-200">
                <td className="py-0.5 px-1">{formatSeconds(cooldownFan.time)}</td>
                <td className="py-0.5 px-1">{cooldownFan.power}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
