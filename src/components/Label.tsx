import React, { useEffect, useState } from 'react';
import { getRoast, getProfile } from '../utils/cache';
import LineChart from './LineChart';

export default function Label() {
  const [profile, setProfile] = useState<any | null>(null);
  const [roast, setRoast] = useState<any | null>(null);
  // const { name } = useParams<{ name: string }>();
  const name = '2_26-12-05_1300';

  useEffect(() => {
    if (!name) return;

    getRoast(name).then(setRoast).catch(console.error);

    getProfile('washed', 'Espresso Medium +++').then(setProfile).catch(console.error);
  }, [name]);

  if (!roast) return;

  // NOTE: roast [beans, density, computed, devices, etypes]
  // temp1 is Env/Exhaust Temp (ET)
  // temp2 is NOT Rate of Rise (Delta ET), it must be computed
  // SET point matches ET perfectly until cooldown, which is automatic
  // rpm is monitored, drum is not
  // Artisan datasets: ET, delta ET, SET, RPM, Fan, Drum
  // I only care about the temp and Ror, which I compute myself

  // NOTE: convert temps that were captured in the wrong degrees
  const temps = roast.temp1.map((t: number) =>
    Math.round(roast.mode === 'F' ? ((t - 32) * 5) / 9 : t),
  );
  const labels = roast.timex.map(Math.round); // ror expects numbers below

  console.log(profile);
  return <LineChart labels={labels} temps={temps} profile={profile} />;
}
