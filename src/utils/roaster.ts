import DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';

export function formatSeconds(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

console.assert(formatSeconds(0) === '0:00');
console.assert(formatSeconds(60) === '1:00');
console.assert(formatSeconds(90) === '1:30');

async function checksum(profile: DeviceRoastProfileHome) {
  const data = new TextEncoder().encode(JSON.stringify(profile));
  const hash = await crypto.subtle.digest('SHA-256', data);
  return btoa(String.fromCharCode(...new Uint8Array(hash))).slice(0, 8);
}

export function normalizeProfile(
  profile: DeviceRoastProfileHome,
  timeOffset = 0,
): DeviceRoastProfileHome {
  // NOTE: both temp and time are measured in 1/10th
  const fromTenth = (v: number) => Math.round(v / 10);

  return {
    ...profile,
    id: profile?.id?.toString(), // TODO: use checksum instead
    tempPoints: profile.tempPoints!.map((point) => ({
      time: fromTenth(point.time) + timeOffset,
      temp: fromTenth(point.temp),
    })),
    fanPoints: profile.fanPoints!.map((point) => ({
      time: fromTenth(point.time) + timeOffset,
      power: point.power, // TODO: not sure what the units are
    })),
    cooldownFan: profile.cooldownFan
      ? {
          time: fromTenth(profile.cooldownFan.time) + timeOffset,
          power: profile.cooldownFan.power, // TODO: not sure what the units are
        }
      : undefined,
  };
}
