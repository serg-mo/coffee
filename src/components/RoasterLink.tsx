import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DeviceRoastProfile, IkawaClient } from '@freekawa/ikawa-home-protocol';
import { IkawaBleTransport } from '@freekawa/ikawa-home-web-bluetooth';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import { useRoasterProfiles } from '../contexts/RoasterProfilesContext';

export function useIkawa() {
  const client = useRef<IkawaClient | null>(null);

  const [isConnected, setIsConnected] = useState(false);
  const [profile, setProfile] = useState<DeviceRoastProfileHome | null>(null);

  useEffect(() => {
    const instance = new IkawaClient(new IkawaBleTransport());
    client.current = instance;

    instance.onDisconnect(() => {
      setIsConnected(false);
      setProfile(null);
    });

    return () => {
      instance.destroy();
      client.current = null;
    };
  }, []);

  const connect = useCallback(async () => {
    if (!client.current) return;

    setIsConnected(false);
    setProfile(null);

    try {
      // NOTE: both calls are necessary the following getProfile
      const device = await client.current.requestDevice();
      const result = await client.current.connect(device);
      const response = await client.current.getProfile();

      const deviceProfile = response?.respProfileGet?.profile;
      if (!deviceProfile) {
        throw new Error('Roaster returned no profile');
      }
      console.log('deviceProfile', deviceProfile);

      setIsConnected(true);
      setProfile(deviceProfile);

      // NOTE: profile names are not globally unique, e.g., Espresso Medium for Natural and Washed beans
      console.log(`Connected to ${result.deviceName}: ${deviceProfile.name}`);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const disconnect = useCallback(async () => {
    try {
      await client.current?.disconnect();
    } finally {
      setProfile(null);
      setIsConnected(false);
    }
  }, []);

  const setDeviceProfile = useCallback(async (deviceProfile: DeviceRoastProfile) => {
    if (!client.current) return;
    await client.current.setProfile(deviceProfile).catch(console.error);
  }, []);

  return {
    isConnected,
    profile,
    setDeviceProfile,
    connect,
    disconnect,
  };
}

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

      {isConnected && chosenProfileId != profile?.id && (
        <button
          onClick={() => {
            // NOTE: profiles within a folder are unique, e.g., natural or washed
            const profile = profiles.find(({ id }) => id === chosenProfileId);
            if (profile) setDeviceProfile(profile);
            // TODO: show success
          }}
          className={buttonStyle}
        >
          Set Profile
        </button>
      )}
    </div>
  );
}
