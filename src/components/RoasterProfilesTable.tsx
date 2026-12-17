import React from 'react';
import { useRoasterProfiles, REFERENCE_PROFILES } from '../contexts/RoasterProfilesContext';
import RoasterProfileCard from './RoasterProfileCard';

export default function RoasterProfilesTable() {
  const { profiles, folder, setFolder } = useRoasterProfiles();
  const folders = ['all', ...Object.keys(REFERENCE_PROFILES)];

  return (
    <div className="flex flex-col gap-2 print:hidden">
      <div className="flex items-center justify-center divide-x divide-gray-300 text-sm">
        {folders.map((f) => (
          <button
            key={f}
            onClick={() => setFolder(f === 'all' ? '' : f)}
            className={`px-2 font-medium ${f === folder || (f === 'all' && !folder) ? 'underline' : ''}`}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center items-start gap-2">
        {profiles.map((profile) => (
          <RoasterProfileCard key={profile.id?.toString() ?? 'unknown'} profile={profile} />
        ))}
      </div>
    </div>
  );
}
