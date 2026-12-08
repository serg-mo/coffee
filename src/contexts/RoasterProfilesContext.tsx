import React, { useState, createContext, useContext, useEffect } from 'react';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import ikawaUrlToDeviceProfile from '../utils/ikawaUrl';
import { getProfile, getBeanData } from '../utils/cache';
import BeanShape from '../types/BeanShape';

// TODO: color code these by group
// https://www.ikawacoffee.com/pro-sample-roaster-profiles/
const REFERENCE_PROFILES = {
  washed: ['washed/a', 'washed/b', 'washed/c'],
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
  // ]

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
  beanData: BeanShape | null;
  profiles: DeviceRoastProfileHome[];
  setProfiles: React.Dispatch<React.SetStateAction<DeviceRoastProfileHome[]>>;
  chosenProfileId: string | null;
  setChosenProfileId: React.Dispatch<React.SetStateAction<string | null>>;
}

const RoasterProfilesContext = createContext<RoasterProfilesContextType | null>(null);

function FolderPicker({ folder, setFolder }: { folder: string, setFolder: () => void }) {
  return (<div className="flex justify-center flex-wrap gap-3">
    {Object.keys(REFERENCE_PROFILES).map((f) => (
      <button
        key={f}
        onClick={() => setFolder(f)}
        className={`px-2 rounded-lg border font-medium ${f === folder ? 'border-gray-400' : 'border-gray-200'}`}
      >
        {f}
      </button>
    ))}
  </div>
  )
}

export function RoasterProfilesProvider({
  sku,
  children,
}: {
  sku: string;
  children: React.ReactNode;
}) {
  const [profiles, setProfiles] = useState<DeviceRoastProfileHome[]>([]);
  const [folder, setFolder] = useState<keyof typeof REFERENCE_PROFILES>('natural');
  const [chosenProfileId, setChosenProfileId] = useState<string | null>(null);
  const [beanData, setBeanData] = useState<BeanShape | null>(null);

  useEffect(() => {
    if (!sku) return;
    getBeanData(sku).then(setBeanData);
  }, [sku]);

  useEffect(() => {
    if (!beanData) return;
    const process = beanData.specifications['process'].toLowerCase();
    setFolder(process as keyof typeof REFERENCE_PROFILES);
  }, [beanData]);

  useEffect(() => {
    const names = Object.values(REFERENCE_PROFILES[folder]);
    Promise.all(names.map(getProfile)).then(setProfiles);
  }, [folder]);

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
    beanData,
    profiles,
    setProfiles,
    chosenProfileId,
    setChosenProfileId,
  };

  if (!profiles.length || !beanData) {
    return <div>Loading...</div>;
  }

  return (
    <div onDragOver={(event) => event.preventDefault()} onDrop={handleDrop}>
      {/* <FolderPicker folder={folder} setFolder={setFolder} /> */}
      <RoasterProfilesContext.Provider value={value}>{children}</RoasterProfilesContext.Provider>
    </div>
  );
}

export function useRoasterProfiles() {
  const context = useContext(RoasterProfilesContext);
  if (!context) throw new Error('useRoasterProfiles must be used within RoasterProfilesProvider');
  return context;
}
