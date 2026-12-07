import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DeviceRoastProfile, IkawaClient } from '@freekawa/ikawa-home-protocol';
import { IkawaBleTransport } from '@freekawa/ikawa-home-web-bluetooth';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import { useRoasterProfiles } from '../contexts/RoasterProfilesContext';
import useIkawa from "../contexts/IkawaContext"

export default function RoasterLink() {
  const { isConnected, profile, setDeviceProfile, connect, disconnect } = useIkawa();
  const { profiles, setProfiles, chosenProfileId } = useRoasterProfiles();

  useEffect(() => {
    if (!profile) return;

    // append, but only if not already there
    setProfiles((prev) =>
      prev.some((item) => item.id === profile.id)
        ? prev
        : [...prev, { ...profile, name: 'Device Profile' }],
    );
  }, [profile]);

  const buttonStyle = 'rounded-md px-1 py-0.5 text-sm font-medium bg-blue-500 text-white';

  if (!navigator.bluetooth) return;

  return (
    <div className="m-auto flex justify-center items-center gap-2 print:hidden">
      <button onClick={isConnected ? disconnect : connect} className={buttonStyle}>
        {isConnected ? 'Disconnect' : 'Connect'}
      </button>
    </div>
  );
}
