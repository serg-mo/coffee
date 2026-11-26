import React, { useCallback, useEffect, useRef, useState } from 'react';
import { IkawaClient } from '@freekawa/ikawa-home-protocol';
import { IkawaBleTransport } from '@freekawa/ikawa-home-web-bluetooth';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';

const PLACEHOLDER: DeviceRoastProfileHome = {
  schema: 1,
  id: 'pNLt8lptRkSDMmfzlSoijg==',
  name: 'Espresso Medium +++',
  tempPoints: [
    {
      time: 0,
      temp: 500,
    },
    {
      time: 436,
      temp: 1303,
    },
    {
      time: 1714,
      temp: 2076,
    },
    {
      time: 4436,
      temp: 2509,
    },
    {
      time: 5203,
      temp: 2457,
    },
  ],
  fanPoints: [
    {
      time: 0,
      power: 211,
    },
    {
      time: 5203,
      power: 178,
    },
  ],
  tempSensor: 1,
  cooldownFan: {
    time: 6401,
    power: 206,
  },
} as const;

export function useIkawa() {
  const client = useRef<IkawaClient | null>(null);

  const [status, setStatus] = useState('Disconnected');
  const [profile, setProfile] = useState<DeviceRoastProfileHome | null>(PLACEHOLDER);

  useEffect(() => {
    const instance = new IkawaClient(new IkawaBleTransport());
    client.current = instance;

    instance.onDisconnect(() => {
      setStatus('Disconnected');
      setProfile(null);
    });

    return () => {
      instance.destroy();
      client.current = null;
    };
  }, []);

  const connect = useCallback(async () => {
    if (!client.current) return;

    setStatus('Connecting...');
    setProfile(null);

    const device = await client.current.requestDevice();
    const result = await client.current.connect(device);

    setStatus(`Connected: ${result.deviceName}`);

    const response = await client.current.getProfile();
    const deviceProfile = response.respProfileGet?.profile;

    if (!deviceProfile) {
      throw new Error('Roaster returned no profile');
    }

    setProfile(deviceProfile);
    console.log(deviceProfile);
  }, []);

  const disconnect = useCallback(async () => {
    try {
      await client.current?.disconnect();
    } finally {
      setProfile(null);
      setStatus('Disconnected');
    }
  }, []);

  return {
    status,
    profile,
    setProfile,
    connect,
    disconnect,
    isConnected: status.startsWith('Connected'),
    isConnecting: status === 'Connecting...',
  };
}

export default function RoasterLink({
  status,
  isConnected,
  isConnecting,
  onConnect,
  onDisconnect,
}: {
  status: string;
  isConnected: boolean;
  isConnecting: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}) {
  const indicator = isConnected
    ? 'bg-green-400'
    : isConnecting
      ? 'bg-yellow-400 animate-pulse'
      : 'bg-gray-500';

  return (
    <div className="inline-flex justify-center items-center gap-2 p-2 print:hidden">
      <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${indicator}`} />

      <span className="text-sm text-gray-300">{status}</span>

      <button
        onClick={isConnected ? onDisconnect : onConnect}
        disabled={isConnecting}
        className={`rounded-md px-1 py-0.5 text-sm font-medium transition-colors disabled:cursor-wait disabled:opacity-50 ${
          isConnected ? 'border border-gray-600 text-gray-300' : 'bg-blue-600 text-white'
        }`}
      >
        {isConnecting ? 'Connecting…' : isConnected ? 'Disconnect' : 'Connect'}
      </button>
    </div>
  );
}
