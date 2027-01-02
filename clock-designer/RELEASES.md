# Dendrdd Clock Designer — 1.1 guided release

January 2, 2027

For people who want an everyday clock they can customize with more information than the CoolLED app offers.

Five color-coded steps: find your sign, check the size and say HELLO, choose a clock, preview and start, and enjoy your clock. After connecting, confirm your panel size, send HELLO + waving hand (replaces the current display), then confirm you see it on the intended sign. No successful response or visual confirmation means no clock upload. Offline design does not require the test but cannot send to a sign.

| Platform | Current package |
|---|---|
| Android | [v1.1 APK](downloads/Dendrdd_Clock_Designer_v1.1.apk) |
| Android source | [v1.1 ZIP](downloads/Dendrdd_Clock_Designer_Source_v1.1.zip) |
| Web / Apple-compatible browser | [Live web app](https://dendrdd.github.io/LED-Sign-Workshop/clock-designer/) · [Web v1.1 ZIP](https://github.com/Dendrdd/LED-Sign-Workshop/raw/refs/heads/main/clock-designer/downloads/Dendrdd_Clock_Designer_Web_v1.1.zip) |
| Raspberry Pi | [v1.1.0 ZIP](downloads/Dendrdd_Clock_Designer_Pi_v1.1.0.zip) |
| Developer SDK (unchanged) | [v0.8.0 ZIP](https://github.com/Dendrdd/LED-Sign-Workshop/raw/refs/heads/main/clock-designer/downloads/Dendrdd_CoolLED_SDK_v0.8.0.zip) |

22 panel sizes, 18 themes and 12 clock formats remain supported. Clock encoders, Bluetooth framing and saved-design formats are unchanged. Existing Android signing certificate is retained. Web Bluetooth requires a compatible browser (on iPhone, try Bluefy; Safari previews only). No native signed iOS app is included.

Validation: Android compiled, signed, and passed eight model/protocol test entry points; 4,752 theme/format/profile combinations passed. Raspberry Pi passed 46 software tests. Web suites passed, including mocked successful and failed HELLO transfers, required visual confirmation, 22 size profiles, offline behavior and lost connection. No physical sign, phone, iPhone, or actual Raspberry Pi hardware was tested for this release. The SuperClock font is not part of this usability release.
