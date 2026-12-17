import protobuf from 'protobufjs';
// @ts-expect-error The bundler loads this .proto file as a module.
import schema from './ikawaProfile.proto';
import DeviceRoastProfileHome from '../types/DeviceRoastProfileHome';

// NOTE: must match
type UrlProfileShape = {
  version: number;
  deviceToken: string;
  profileName: string;
  curvePoints: { x?: number; y: number }[];
  annotations: { x?: number; y: number }[];
  metaPoints: { x: number; y: number }[];
};

const messageType = protobuf.parse(schema).root.lookupType('ikawa.IkawaProfile');

function decodeBase64(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

export default function ikawaUrlToDeviceProfile(url: string): DeviceRoastProfileHome {
  // url contains binary data that needs to be interpreted with one of these protos
  // see https://github.com/tylergunderson/freekawa-web/tree/main/public/proto
  // see https://github.com/tylergunderson/freekawa-web/blob/main/src/services/protobufService.ts#L260
  const token = new URL(url).search.slice(1);

  const message = messageType.decode(decodeBase64(token));
  const options = { longs: String, enums: String, bytes: String };
  const profile = messageType.toObject(message, options) as UrlProfileShape;
  // console.log(profile);

  const converted = {
    schema: 1,
    id: profile.deviceToken,
    name: profile.profileName.trim(),
    tempPoints: profile.curvePoints.map(({ x, y }) => ({ time: x ?? 0, temp: y })), // primary
    fanPoints: profile.annotations.map(({ x, y }) => ({ time: x ?? 0, power: y })), // secondary
    tempSensor: 0,
    cooldownFan: undefined,
  };
  // console.log(converted);

  return converted;
}
