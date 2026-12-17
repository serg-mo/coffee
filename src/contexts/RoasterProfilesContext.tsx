import React, { useState, createContext, useContext, useEffect } from 'react';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import ikawaUrlToDeviceProfile from '../utils/ikawaUrl';
import { getProfile } from '../utils/cache';

// https://www.ikawacoffee.com/pro-sample-roaster-profiles/

// bean temp is ~40C lower than the setpoint
// 30+ seconds minimum between setpoints, 2 minutes for the beans to fully 'soak'

export type ProcessType = 'natural' | 'washed' | 'espresso' | 'sample';

export const REFERENCE_PROFILES: Partial<Record<ProcessType, string[]>> = {
  // TODO: washed/e ended up with medium, which is what I wanted, but no development because of warmup
  // TODO: washed/e should spend the first 60 seconds warming up from ambient to 100 + 40, i.e. beans at water boiling point
  // TODO: do not chop off the warmup section, just accept that ET will lag SET at first
  // TODO: washed/e is my best one so far, I just need a dedicated warmup and development section
  // TODO: the first two temp points and their RoR is what distinguishes natural vs washed, e.g., [100C @ 0, 150C @ 60] is 50C/m too fast
  // TODO: what happens if the first timePoint does not have a time of 0, will it preheat differently?
  // TODO: what happens if the first timePoint at time of 0 is temp 0, will it preheat differently?

  // TODO: first 90 sec is warmup, ignore RoR at this section
  // TODO: the very first overved temp is going to be the ambient temp

  // IKAWA Home can do 50C in 10 seconds (5C/sec or 300C/min), but that's way too fast (0-150 in 30 sec at max speed).
  // Preheat to the first setpoint is automatic and it is timed, (room temp to 135-165C in under 60 sec).
  // Keep Rate of Rise (RoR) below 120C/m (2C/sec), gradually taper down after the drying phase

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

export function RoasterProfilesProvider({
  children,
  initFolder,
}: {
  children: React.ReactNode;
  initFolder?: ProcessType;
}) {
  const [profiles, setProfiles] = useState<DeviceRoastProfileHome[]>([]);
  const [folder, setFolder] = useState(initFolder ?? '');
  const [chosenProfileId, setChosenProfileId] = useState<string | null>(null);

  useEffect(() => {
    const names = folder
      ? (REFERENCE_PROFILES[folder] ?? [])
      : Object.values(REFERENCE_PROFILES).flat();
    Promise.all(names.map(getProfile)).then(setProfiles);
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

export function useRoasterProfiles() {
  const context = useContext(RoasterProfilesContext);
  if (!context) throw new Error('useRoasterProfiles must be used within RoasterProfilesProvider');
  return context;
}
