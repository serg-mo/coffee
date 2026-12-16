import React from 'react';
import { useRoasterProfiles } from '../contexts/RoasterProfilesContext';
import RoasterProfileCard from './RoasterProfileCard';

export default function RoasterProfilesTable() {
  const { profiles } = useRoasterProfiles();

  return (
    <div className="flex flex-wrap justify-center items-start gap-2">
      {profiles.map((profile) => (
        <RoasterProfileCard key={profile.id.toString()} profile={profile} />
      ))}
    </div>
  );
}
