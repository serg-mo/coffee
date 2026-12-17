import DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';

export function formatSeconds(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

console.assert(formatSeconds(0) === '0:00');
console.assert(formatSeconds(60) === '1:00');
console.assert(formatSeconds(90) === '1:30');

export function normalizeProfile(profile: DeviceRoastProfileHome): DeviceRoastProfileHome {
  // NOTE: this is only used in charts and cards
  const fromTenth = (v: number) => Math.round(v / 10);

  return {
    ...profile,
    id: profile?.id?.toString(),
    tempPoints: profile.tempPoints!.map((point) => ({
      time: fromTenth(point.time), // 1/10th of a second
      temp: fromTenth(point.temp), // 1/10th of C
    })),
    fanPoints: profile.fanPoints!.map((point) => ({
      time: fromTenth(point.time), // 1/10th of a second
      power: point.power, // TODO: not sure what the units are
    })),
    cooldownFan: profile.cooldownFan
      ? {
          time: fromTenth(profile.cooldownFan.time), // 1/10th of a second
          power: profile.cooldownFan.power, // TODO: not sure what the units are
        }
      : undefined,
  };
}
