import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DeviceRoastProfile, IkawaClient } from '@freekawa/ikawa-home-protocol';
import { IkawaBleTransport } from '@freekawa/ikawa-home-web-bluetooth';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import { useRoaster } from './Roaster';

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

    // NOTE: both calls are necessary the following getProfile
    const device = await client.current.requestDevice();
    const result = await client.current.connect(device);
    const response = await client.current.getProfile();
    const deviceProfile = response.respProfileGet?.profile;

    if (!deviceProfile) {
      throw new Error('Roaster returned no profile');
    }

    setIsConnected(true);
    setProfile(deviceProfile);

    console.log(`Connected to ${result.deviceName}: ${deviceProfile.name}`);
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
  const { profiles, setProfiles, deviceProfileName, chosenProfileName, setDeviceProfileName } =
    useRoaster();

  useEffect(() => {
    if (!profile) return;

    // append, but only if not already there
    setProfiles((prev) =>
      prev.some((item) => item.name === profile.name) ? prev : [...prev, profile],
    );

    setDeviceProfileName(profile.name);
  }, [profile]);

  const indicator = isConnected ? 'bg-green-400' : 'bg-gray-500';

  return (
    <div className="inline-flex justify-center items-center gap-2 p-2 print:hidden">
      <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${indicator}`} />

      <button
        onClick={isConnected ? disconnect : connect}
        className="rounded-md px-1 py-0.5 text-sm font-medium bg-blue-600 text-white"
      >
        {isConnected ? 'Disconnect' : 'Connect'}
      </button>

      <button
        onClick={() => {
          if (deviceProfileName !== chosenProfileName) {
            const profile = profiles.find((item) => item.name === chosenProfileName);
            if (profile) setDeviceProfile(profile);
          }
        }}
        disabled={!isConnected}
        className={`rounded-md px-1 py-0.5 text-sm font-medium transition-colors disabled:cursor-wait disabled:opacity-50 bg-blue-600 text-white`}
      >
        Set Profile
      </button>
    </div>
  );
}
