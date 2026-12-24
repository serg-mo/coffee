// Artisan Log file
// SET point matches ET perfectly until cooldown, which is automatic
// rpm is monitored, drum is not
// Artisan datasets: ET, delta ET, SET, RPM, Fan, Drum

export default interface AlogShape {
    mode: "C" | "F";
    title: string; // NOTE: "beans" prop requires an account

    density: any;
    computed: any;
    devices: any;
    etypes: any;
    temp1: number[]; // Environment/Exhaust Temp (ET)
    temp2: number[]; // NOT Rate of Rise (Delta ET), it must be computed
    timex: number[];
    extraname1: string[]; // SET temp, 3 arrays
    extraname2: string[]; // RPM of the fan, 3 arrays
    extratemp1: number[][]; // 3 arrays
    extratemp2: number[][]; // 3 arrays

    ambientTemp: number;
    ambient_humidity: number;
    ambient_pressure: number;

    whole_color: number; // Agtron
    ground_color: number; // Agtron

    roastisodate: string;
    roasttime: string;
    roastepoch: number;

    roastUUID: string;
}