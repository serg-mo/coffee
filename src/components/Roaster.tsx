import React, { useCallback, useEffect, useRef, useState } from 'react';
import { IkawaClient, type DeviceRoastProfile } from '@freekawa/ikawa-home-protocol';
import { IkawaBleTransport } from '@freekawa/ikawa-home-web-bluetooth';
import RoasterProfile from './RoasterProfile';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';

function useIkawa() {
  const client = useRef<IkawaClient | null>(null);

  const [status, setStatus] = useState('Disconnected');
  const [profile, setProfile] = useState<DeviceRoastProfileHome | null>(null);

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

    try {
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
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error));
    }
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
    connect,
    disconnect,
    isConnected: status.startsWith('Connected'),
    isConnecting: status === 'Connecting...',
  };
}

function ConnectionPanel({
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
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <span className={`h-3 w-3 rounded-full ${indicator}`} />
          <div className="text-sm text-gray-400">{status}</div>
        </div>

        <div className="flex gap-2">
          {isConnected ? (
            <button
              onClick={onDisconnect}
              className="px-5 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 font-medium text-sm transition"
            >
              Disconnect
            </button>
          ) : (
            <button
              onClick={onConnect}
              disabled={isConnecting}
              className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 active:bg-blue-700 font-medium text-sm transition disabled:opacity-50"
            >
              Connect
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Roaster() {
  const { status, profile, connect, disconnect, isConnected, isConnecting } = useIkawa();

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <ConnectionPanel
          status={status}
          isConnected={isConnected}
          isConnecting={isConnecting}
          onConnect={connect}
          onDisconnect={disconnect}
        />

        {profile && <RoasterProfile profile={profile} />}
      </div>
    </div>
  );
}
