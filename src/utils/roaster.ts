import DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';
import { sha256 } from 'js-sha256';

export function formatSeconds(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

console.assert(formatSeconds(0) === '0:00');
console.assert(formatSeconds(60) === '1:00');
console.assert(formatSeconds(90) === '1:30');

export function formatPower(v: number) {
  // NOTE: two bytes, 209 is for moving beans
  return `${Math.round(100 * (v / 256))}%`;
}

function checksum(profile: DeviceRoastProfileHome) {
  // must be 16 bytes of Base64
  return btoa(String.fromCharCode(...sha256.array(JSON.stringify(profile)).slice(0, 16)));
}

export function normalizeProfile(
  profile: DeviceRoastProfileHome,
  timeOffset = 0,
): DeviceRoastProfileHome {
  // NOTE: both temp and time are measured in 1/10th
  const fromTenth = (v: number) => Math.round(v / 10);

  return {
    ...profile,
    id: checksum(profile),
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
