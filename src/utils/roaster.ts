import DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';

export function formatSeconds(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

console.assert(formatSeconds(0) === '0:00');
console.assert(formatSeconds(60) === '1:00');
console.assert(formatSeconds(90) === '1:30');

export function normalizeProfile(profile: DeviceRoastProfileHome): DeviceRoastProfileHome {
  return {
    ...profile,
    id: profile?.id?.toString(),
    tempPoints: profile.tempPoints.map((point) => ({
      time: Math.round(point.time / 10), // 1/10th of a second
      temp: Math.round(point.temp / 10), // 1/10th of C
    })),
    fanPoints: profile.fanPoints.map((point) => ({
      time: Math.round(point.time / 10), // 1/10th of a second
      power: point.power, // TODO: not sure what the units are
    })),
  };
}
