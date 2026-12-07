import React, { useEffect } from 'react';
import { useRoaster } from '../contexts/RoasterContext';
import { getProfile } from '../utils/cache';
import RoasterProfilesTable from './RoasterProfilesTable';
import RoasterProfilesChart from './RoasterProfilesChart';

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

// TODO: keep the current device profile no matter what, maybe graph it separately

export default function RoasterProfiles() {
  const { setProfiles } = useRoaster();

  useEffect(() => {
    Promise.all(REFERENCE_PROFILES.map(getProfile)).then(setProfiles);
  }, []);

  return (
    <>
      <RoasterProfilesChart />
      <RoasterProfilesTable />
    </>
  );
}
