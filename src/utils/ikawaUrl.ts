import protobuf from 'protobufjs';
import schema from './ikawaProfile.proto';

const messageType = protobuf.parse(schema).root.lookupType('ikawa.IkawaProfile');

function decodeBase64(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '');

  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');

  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

export default function ikawaUrlToDeviceProfile(url: string) {
  // url contains binary data that needs to be interpreted with one of these protos
  // see https://github.com/tylergunderson/freekawa-web/tree/main/public/proto
  // see https://github.com/tylergunderson/freekawa-web/blob/main/src/services/protobufService.ts#L260
  const token = new URL(url).search.slice(1);

  const message = messageType.decode(decodeBase64(token));
  const options = { longs: String, enums: String, bytes: String };

  return messageType.toObject(message, options);
}
