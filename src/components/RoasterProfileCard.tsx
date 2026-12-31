import React, { useState } from 'react';
import { useRoasterProfiles } from '../contexts/RoasterProfilesContext';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import { formatSeconds, formatPower, normalizeProfile } from '../utils/roaster';
import useIkawa from '../contexts/IkawaContext';
import { FaCheck, FaFileUpload } from 'react-icons/fa';

function RoasterProfileButton({ profile }: { profile: DeviceRoastProfileHome }) {
  const { setDeviceProfile } = useIkawa();
  const [isUploadSuccess, setIsUploadSuccess] = useState(false);

  return (
    <button
      onClick={() => setDeviceProfile(profile).then(() => setIsUploadSuccess(true))}
      className={`shrink-0 p-1.5 rounded-md ${isUploadSuccess ? 'scale-120' : 'text-gray-600'}`}
      title="Upload to roaster"
    >
      {isUploadSuccess ? <FaCheck size={18} /> : <FaFileUpload size={18} />}
    </button>
  );
}

export default function RoasterProfileCard({ profile }: { profile: DeviceRoastProfileHome }) {
  const { id, name, tempPoints = [], fanPoints = [], cooldownFan } = normalizeProfile(profile);
  const { chosenProfileId, setChosenProfileId } = useRoasterProfiles();
  const { isConnected, profile: deviceProfile } = useIkawa();

  const className = `w-40 mb-2 break-inside-avoid cursor-pointer border rounded ${id === chosenProfileId ? 'border-gray-500' : 'border-gray-200'} ${deviceProfile?.id === id ? 'bg-gray-100' : ''}`;

  // TODO: ids matching SHOULD mean temp/fan points are exactly the same
  return (
    <div onMouseOver={() => setChosenProfileId(String(id))} className={className}>
      <header className="flex items-center justify-between gap-3 w-full p-1 bg-gray-200 rounded-t">
        <div className="text-s font-medium text-gray-700 truncate" title={name}>
          {name}
        </div>

        {/* TODO: on success, re-fetch device profile  */}
        {isConnected && <RoasterProfileButton profile={profile} />}
      </header>

      <div className="flex items-start justify-between gap-2 text-[0.8em] font-mono tabular-nums p-2">
        <table className="border-collapse ">
          <thead>
            <tr className="font-medium uppercase">
              <td className="py-0.5 pr-1">Time</td>
              <td className="py-0.5">Temp</td>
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
              <td className="py-0.5 px-1">Time</td>
              <td className="py-0.5 px-1">Fan</td>
            </tr>
          </thead>
          <tbody>
            {fanPoints.map((point) => (
              <tr key={point.time} className="border-t border-gray-200">
                <td className="py-0.5 px-1">{formatSeconds(point.time)}</td>
                <td className="py-0.5 px-1">{formatPower(point.power)}</td>
              </tr>
            ))}
            {typeof cooldownFan === 'object' && (
              <tr className="border-t border-gray-200 bg-gray-200">
                <td className="py-0.5 px-1">{formatSeconds(cooldownFan.time)}</td>
                <td className="py-0.5 px-1">{formatPower(cooldownFan.power)}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
