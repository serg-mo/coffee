import React, { useState, createContext, useContext, useEffect } from 'react';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import ikawaUrlToDeviceProfile from '../utils/ikawaUrl';
import { getProfile } from '../utils/cache';

// https://www.ikawacoffee.com/pro-sample-roaster-profiles/

// bean temp is ~40C lower than the setpoint
// 30+ seconds minimum between setpoints, 2 minutes for the beans to fully 'soak'
// NOTE: the very first ET is ambient temp
// NOTE: cooldownFan is required, tempPoints must start at time=0, fanPoints must have 2 points, both should end at the same time
// NOTE: ET will lag SET at first, ~1min
// IKAWA Home can do 50C in 10 seconds (5C/sec or 300C/min), but that's way too fast (0-150 in 30 sec at max speed).
// Preheat to the first setpoint is automatic and it is timed, (room temp to 135-165C in under 60 sec).
// Keep Rate of Rise (RoR) below 120C/m (2C/sec), gradually taper down after the drying phase

// NOTE: IKAWA is 1.7kW which is close to 1.8kW max on a standard 15A circuit
// NOTE: this explains why it can only go up to ~230C, max heater is the same with and without beans

export type ProcessType = 'natural' | 'washed' | 'espresso' | 'sample';

export const REFERENCE_PROFILES: Partial<Record<ProcessType, string[]>> = {
  // NOTE: all washed profiles have the same fan speeds, 10 min total
  washed: ['washed/ethorglimu'],
  natural: ['natural/a', 'natural/b', 'natural/c'],

  // espresso: [
  //   'espresso/IKAWA SCA Ben Put',
  //   'espresso/IKAWA SCA Geoff Woodley',
  //   'espresso/WBC 2017 Eiermann El Puente',
  //   'espresso/WBC 2017 Ben Put',
  // ],

  // sample: [
  //   'sample/Alexandru Niculae-Eval',
  //   'sample/Anthony 19 grams',
  //   'sample/Atlas Universal Sample Roast',
  //   'sample/Caravela for IKAWA',
  //   'sample/CoffeeMind REF',
  //   'sample/HighAlt1800m Christopher Feran',
  //   'sample/Patrik Rolf WBrC 2019',
  //   'sample/Square Mile',
  //   'sample/Sustainable Harvest Standard',
  // ],

  // africa: ['africa/Raw Materials Rwandan Tasting Set V2'],
  // // indonesia
  // 'central america': [
  //   'central america/Adam Shaw SCAA',
  //   'central america/Rob Hoos Sample Roast',
  // ],
  // 'south america': [
  //   'south america/Brazil Minas Gerais - Luli',
  //   'south america/Washed Typica Mexico Ensambles',
  // ]
};

interface RoasterProfilesContextType {
  profiles: DeviceRoastProfileHome[];
  setProfiles: React.Dispatch<React.SetStateAction<DeviceRoastProfileHome[]>>;
  chosenProfileId: string | null;
  setChosenProfileId: React.Dispatch<React.SetStateAction<string | null>>;
  folder: string;
  setFolder: React.Dispatch<React.SetStateAction<string>>;
}

const RoasterProfilesContext = createContext<RoasterProfilesContextType | null>(null);

export function RoasterProfilesProvider({ children }: { children: React.ReactNode }) {
  const [profiles, setProfiles] = useState<DeviceRoastProfileHome[]>([]);
  const [folder, setFolder] = useState<ProcessType>();
  const [chosenProfileId, setChosenProfileId] = useState<string | null>(null);

  // TODO: fetch them all at the beginning, filter by folder on demand
  useEffect(() => {
    const names = folder
      ? (REFERENCE_PROFILES[folder] ?? [])
      : Object.values(REFERENCE_PROFILES).flat();
    Promise.all(names.map(getProfile)).then(setProfiles);
    // NOTE: changing the folder must also reset chosenProfileId, because the new profiles may not contain it
  }, [folder]);

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    const url = event.dataTransfer.getData('text/plain');
    const urlProfile = ikawaUrlToDeviceProfile(url);
    console.log(urlProfile);
  };

  const value = {
    profiles,
    setProfiles,
    chosenProfileId,
    setChosenProfileId,
    folder,
    setFolder,
  };

  if (!profiles.length) {
    return <div>Loading...</div>;
  }

  return (
    <div onDragOver={(event) => event.preventDefault()} onDrop={handleDrop}>
      <RoasterProfilesContext.Provider value={value}>{children}</RoasterProfilesContext.Provider>
    </div>
  );
}

// NOTE: used in chart and table
export function useRoasterProfiles() {
  const context = useContext(RoasterProfilesContext);
  if (!context) throw new Error('useRoasterProfiles must be used within RoasterProfilesProvider');
  return context;
}
