# Coffee

<!-- 830px wide -->
![Demo](./public/images/demo.gif)

![Label](./public/images/label.jpg)

# Roasting Notes
TODO: use bean.sku as profileName


Chrome on Mac can connect to IKAWA, but Chrome on PC can not.
Artisan on PC can log IKAWA, but Artisan on Mac can not.

My code on Mac can write a new profile, but PC has to log the roast, and that switch is expensive.
My code on Mac can also log the roast, instead of Artisan, freekawa does that + it has a beautiful profile editor.

OmniFlux has on-device storage + Artisan integration, but I want single .alog file

```
// @freekawa/ikawa-home-protocol/dist/telemetry.d.ts
export interface RoastTelemetrySample {
    roastTimeSeconds: number;
    fanRaw: number;
    state: number;
    heaterRaw: number;
    setpointC: number;
    boardTempC: number;
    beanTempC: number;
    beanTempFilteredC: number;
    fanRpmMeasured: number;
    fanRpmSetpoint: number;
    fanPowerRaw: number;
    relayState: number;
    pidSensor: number;
    rorBelowRaw: number;
    capturedAt: number;
}
```

Protocol calls these temp_above and temp_below, freekawa just maps temp_below to beanTempC