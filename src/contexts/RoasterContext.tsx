import React, { useState, createContext, useContext } from 'react';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import ikawaUrlToDeviceProfile from '../utils/ikawaUrl';

interface RoasterContextType {
  profiles: DeviceRoastProfileHome[];
  setProfiles: React.Dispatch<React.SetStateAction<DeviceRoastProfileHome[]>>;
  deviceProfileName: string | null;
  setDeviceProfileName: React.Dispatch<React.SetStateAction<string | null>>;
  chosenProfileName: string | null;
  setChosenProfileName: React.Dispatch<React.SetStateAction<string | null>>;
}

const RoasterContext = createContext<RoasterContextType | null>(null);

export function RoasterProvider({ children }: { children: React.ReactNode }) {
  const [profiles, setProfiles] = useState<DeviceRoastProfileHome[]>([]);
  const [deviceProfileName, setDeviceProfileName] = useState<string | null>(null);
  const [chosenProfileName, setChosenProfileName] = useState<string | null>(null);

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    const url = event.dataTransfer.getData('text/plain');
    const urlProfile = ikawaUrlToDeviceProfile(url);

    // append, but only if not already there
    setProfiles((prev) =>
      prev.some((item) => item.name === urlProfile.name) ? prev : [...prev, urlProfile],
    );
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

  const value = {
    profiles: normalized,
    setProfiles,
    deviceProfileName,
    setDeviceProfileName,
    chosenProfileName,
    setChosenProfileName,
  };

  return (
    <div onDragOver={(event) => event.preventDefault()} onDrop={handleDrop}>
      <RoasterContext.Provider value={value}>{children}</RoasterContext.Provider>
    </div>
  );
}

export function useRoaster() {
  const context = useContext(RoasterContext);
  if (!context) throw new Error('useRoaster must be used within RoasterProvider');
  return context;
}
