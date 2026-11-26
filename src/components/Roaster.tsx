import React, { useCallback, useEffect, useRef, useState } from 'react';
import { IkawaClient, DeviceRoastProfile } from '@freekawa/ikawa-home-protocol';
import { IkawaBleTransport } from '@freekawa/ikawa-home-web-bluetooth';
import RoasterProfile from './RoasterProfile';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import ikawaUrlToDeviceProfile from '../utils/ikawaUrl';
import RoasterLink, { useIkawa } from './RoasterLink';
import RoasterProfileTable from './RoasterProfileTable';
import RoasterProfileChart from './RoasterProfileChart';

// https://www.ikawacoffee.com/pro-sample-roaster-profiles/
export default function Roaster() {
  const { status, profile, setProfile, connect, disconnect, isConnected, isConnecting } =
    useIkawa();
  const [profiles, setProfiles] = useState<DeviceRoastProfileHome[]>([profile]);

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const url = event.dataTransfer.getData('text/plain');
    const urlProfile = ikawaUrlToDeviceProfile(url);

    setProfiles((prev) => [...prev, urlProfile]);
  };

  const normalized = profiles.map((profile) => ({
    ...profile,
    tempPoints: profile.tempPoints.map((point) => ({
      time: Math.round(point.time / 10), // 1/10th of a second
      temp: Math.round(point.temp / 10), // 1/10th of C
    })),
    fanPoints: profile.fanPoints.map((point) => ({
      time: Math.round(point.time / 10), // 1/10th of a second
      power: point.power, // TODO: not sure what the units are
    })),
  }));
  // console.log(normalized);

  return (
    <div
      className="h-[6in] w-[4in] overflow-hidden flex flex-col gap-2 mx-auto"
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
    >
      <RoasterLink
        status={status}
        isConnected={isConnected}
        isConnecting={isConnecting}
        onConnect={connect}
        onDisconnect={disconnect}
      />

      {normalized.length > 0 && (
        <div className="w-full space-y-3">
          <RoasterProfileChart profiles={normalized} />
          <RoasterProfileTable profiles={normalized} />
        </div>
      )}
    </div>
  );
}
