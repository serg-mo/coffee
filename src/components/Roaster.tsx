import React, { useEffect, useState, createContext, useContext } from 'react';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import ikawaUrlToDeviceProfile from '../utils/ikawaUrl';
import RoasterLink from './RoasterLink';
import RoasterProfileTable from './RoasterProfileTable';
import RoasterProfileChart from './RoasterProfileChart';
import RoasterProfiles from './RoasterProfiles';
import RoasterLog from './RoasterLog';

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

  return (
    <div
      className="h-[6in] w-[4in] overflow-hidden flex flex-col gap-2 mx-auto"
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
    >
      <RoasterContext.Provider
        value={{
          profiles: normalized,
          setProfiles,
          deviceProfileName,
          setDeviceProfileName,
          chosenProfileName,
          setChosenProfileName,
        }}
      >
        {children}
      </RoasterContext.Provider>
    </div>
  );
}

export function useRoaster() {
  const context = useContext(RoasterContext);
  if (!context) throw new Error('useRoaster must be used within RoasterProvider');
  return context;
}

// https://www.ikawacoffee.com/pro-sample-roaster-profiles/
export default function Roaster({ id }: { id?: string }) {
  // console.log(`Bean id ${id}`)
  // TODO: find all related roat logs for this bean id

  return (
    <RoasterProvider>
      <RoasterLink />
      <RoasterProfiles />
      <RoasterProfileChart />
      <RoasterProfileTable />

      {/* <RoasterLog /> */}
    </RoasterProvider>
  );
}
