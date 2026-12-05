import React, { useState, createContext, useContext } from 'react';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import ikawaUrlToDeviceProfile from '../utils/ikawaUrl';

interface RoasterContextType {
  profiles: DeviceRoastProfileHome[];
  setProfiles: React.Dispatch<React.SetStateAction<DeviceRoastProfileHome[]>>;
  chosenProfileId: string | null;
  setChosenProfileId: React.Dispatch<React.SetStateAction<string | null>>;
}

const RoasterContext = createContext<RoasterContextType | null>(null);

export function RoasterProvider({ children }: { children: React.ReactNode }) {
  const [profiles, setProfiles] = useState<DeviceRoastProfileHome[]>([]);
  const [chosenProfileId, setChosenProfileId] = useState<string | null>(null);

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    const url = event.dataTransfer.getData('text/plain');
    const urlProfile = ikawaUrlToDeviceProfile(url);

    // append, but only if not already there
    setProfiles((prev) =>
      prev.some((item) => item.name === urlProfile.name) ? prev : [...prev, urlProfile],
    );
  };

  const value = {
    profiles,
    setProfiles,
    chosenProfileId,
    setChosenProfileId,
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
