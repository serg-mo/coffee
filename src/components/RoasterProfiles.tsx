import React, { useEffect, useState } from 'react';
import type DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import { useRoaster } from './Roaster';

// https://www.ikawacoffee.com/pro-sample-roaster-profiles/
const PROFILE_URLS = [
  '/data/profiles/Espresso Medium +.json',
  '/data/profiles/Espresso Medium ++.json',
  '/data/profiles/Espresso Medium +++.json',
];

export default function RoasterProfiles() {
  const { profiles, setProfiles } = useRoaster();
  const [urlProfiles, setUrlProfiles] = useState<DeviceRoastProfileHome[]>([]);

  useEffect(() => {
    Promise.all(
      PROFILE_URLS.map(async (url) => {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to fetch ${url}`);
        return response.json() as Promise<DeviceRoastProfileHome>;
      }),
    )
      .then((p) => {
        setUrlProfiles(p);
        return p;
      })
      .then(setProfiles)
      .catch(console.error);
  }, []);

  const toggleProfile = (profile: DeviceRoastProfileHome) => {
    setProfiles((prev) =>
      prev.some((item) => item.name === profile.name)
        ? prev.filter((item) => item.name !== profile.name)
        : [...prev, profile],
    );
  };

  return null;

  // return (
  //   <div className="flex flex-col divide-y divide-gray-100 text-[7px]">
  //     {urlProfiles.map((profile) => {
  //       const isSelected = profiles.some((item) => item.name === profile.name);

  //       return (
  //         <label
  //           key={profile.name}
  //           className={`flex items-center py-0.5 cursor-pointer ${isSelected ? 'font-bold' : ''}`}
  //           onClick={() => toggleProfile(profile)}
  //         >
  //           {profile.name}
  //         </label>
  //       );
  //     })}
  //   </div>
  // );
}
