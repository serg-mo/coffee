import type { DeviceRoastProfile } from "@freekawa/ikawa-home-protocol";

// NOTE: there are more fields possible, but this is what's available on my IKAWA Home 100g
type DeviceRoastProfileHome = Pick<
    DeviceRoastProfile,
    | "schema"
    | "id"
    | "name"
    | "tempPoints"
    | "fanPoints"
    | "tempSensor"
    | "cooldownFan"
    >;

export default DeviceRoastProfileHome;