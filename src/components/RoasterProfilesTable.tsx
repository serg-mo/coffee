import React from 'react';
import { useRoaster } from '../contexts/RoasterContext';
import RoasterProfileCard from './RoasterProfileCard';

export default function RoasterProfilesTable() {
  const { profiles } = useRoaster();
  if (!profiles.length) return;

  return (
    <div className="columns-5 gap-2">
      {profiles.map((profile) => (
        <RoasterProfileCard key={profile.id.toString()} profile={profile} />
      ))}
    </div>
  );
}
