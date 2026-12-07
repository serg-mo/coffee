import React, { useState, createContext, useContext, useEffect } from 'react';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import ikawaUrlToDeviceProfile from '../utils/ikawaUrl';
import { getProfile } from '../utils/cache';

// TODO: color code these by group
// https://www.ikawacoffee.com/pro-sample-roaster-profiles/
const REFERENCE_PROFILES = [
  'washed/Espresso Medium +',
  'washed/Espresso Medium ++',
  'washed/Espresso Medium +++',

  'natural/Espresso Medium +',
  'natural/Espresso Medium ++',
  'natural/Espresso Medium +++',

  'espresso/IKAWA SCA Ben Put',
  'espresso/IKAWA SCA Geoff Woodley',
  'espresso/WBC 2017 Eiermann El Puente',
  'espresso/WBC 2017 Ben Put',

  'sample/Alexandru Niculae-Eval',
  'sample/Anthony 19 grams',
  'sample/Atlas Universal Sample Roast',
  'sample/Caravela for IKAWA',
  'sample/CoffeeMind REF',
  'sample/HighAlt1800m Christopher Feran',
  'sample/Patrik Rolf WBrC 2019',
  'sample/Square Mile',
  'sample/Sustainable Harvest Standard',
  // africa: ['Raw Materials Rwandan Tasting Set V2'],
  // indonesia: [],
  // 'central america': ['Adam Shaw SCAA', 'Rob Hoos Sample Roast'],
  // 'south america': ['Brazil Minas Gerais - Luli', 'Washed Typica Mexico Ensambles'],
];

interface RoasterProfilesContextType {
  profiles: DeviceRoastProfileHome[];
  setProfiles: React.Dispatch<React.SetStateAction<DeviceRoastProfileHome[]>>;
  chosenProfileId: string | null;
  setChosenProfileId: React.Dispatch<React.SetStateAction<string | null>>;
}

const RoasterProfilesContext = createContext<RoasterProfilesContextType | null>(null);

export function RoasterProfilesProvider({ children }: { children: React.ReactNode }) {
  const [profiles, setProfiles] = useState<DeviceRoastProfileHome[]>([]);
  const [chosenProfileId, setChosenProfileId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all(REFERENCE_PROFILES.map(getProfile)).then(setProfiles);
  }, []);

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

  if (!profiles.length) {
    return <div>Loading Roaster Profiles...</div>;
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
