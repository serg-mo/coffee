import React from 'react';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import RoasterProfileTable from './RoasterProfileTable';
import RoasterProfileChart from './RoasterProfileChart';

export default function RoasterProfile({ profile }: { profile: DeviceRoastProfileHome }) {
  const currentProfile = {
    ...profile,
    tempPoints: profile.tempPoints.map((point) => ({
      time: Math.round(point.time / 10), // 1/10th of a second
      temp: Math.round(point.temp / 10), // 1/10th of C
    })),
    fanPoints: profile.fanPoints.map((point) => ({
      time: Math.round(point.time / 10), // 1/10th of a second
      power: point.power, // TODO: not sure what the units are
    })),
  };
  // console.log(currentProfile)

  return (
    <div className="w-full space-y-3">
      <div className="text-base font-semibold text-gray-800 text-center">{currentProfile.name}</div>

      <RoasterProfileChart profile={currentProfile} />

      <div className="w-3/4 m-auto flex flex-row items-start justify-between">
        <RoasterProfileTable points={currentProfile.tempPoints} />
        <RoasterProfileTable points={currentProfile.fanPoints} />
      </div>
    </div>
  );
}
