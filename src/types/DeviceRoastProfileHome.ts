import type { DeviceRoastProfileLike } from "@freekawa/ikawa-home-protocol";

// NOTE: there are more fields possible, but this is what's available on my IKAWA Home 100g
// NOTE: tempPoints first element must be at time:0 or it will not upload
// NOTE: 12 min safety shutoff, but most profiles finish in 6-7 minutes
type DeviceRoastProfileHome = Pick<
    DeviceRoastProfileLike,
    | "schema"
    | "id"
    | "name"
    | "tempPoints"
    | "fanPoints"
    | "tempSensor"
    | "cooldownFan"
    >;

export default DeviceRoastProfileHome;