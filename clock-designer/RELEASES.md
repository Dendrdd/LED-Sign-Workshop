# Dendrdd Clock Designer — 1.2 connection-flow repair

January 2, 2027

For people who want an everyday clock they can customize with more information than the CoolLED app offers.

The 1.1 guided flow could leave users with disabled buttons after connection. Version 1.2 removes the separate size checkbox: choose the LED size, tap **Confirm size & send HELLO**, agree to replace the sign display, then tap **Yes, I see HELLO** to open clock design. Required identification remains enforced. The app does not treat a failed transfer or an absent visual confirmation as success. An off sign gets an obvious Turn sign ON action. Incorrect saved dimensions get a correction action. The user can retry or reconnect; lost links return to Find sign. Android and web allow canceling an active connection or transfer. No automatic repeated display writes are started.

| Platform | Current package |
|---|---|
| Android | [v1.2 APK](downloads/Dendrdd_Clock_Designer_v1.2.apk) |
| Android source | [v1.2 ZIP](downloads/Dendrdd_Clock_Designer_Source_v1.2.zip) |
| Web / Apple-compatible browser | [Live web app](https://dendrdd.github.io/LED-Sign-Workshop/clock-designer/) · [Web v1.2 ZIP](https://github.com/Dendrdd/LED-Sign-Workshop/raw/refs/heads/main/clock-designer/downloads/Dendrdd_Clock_Designer_Web_v1.2.zip) |
| Raspberry Pi | [v1.2.0 ZIP](downloads/Dendrdd_Clock_Designer_Pi_v1.2.0.zip) |
| Developer SDK (unchanged) | [v0.8.0 ZIP](https://github.com/Dendrdd/LED-Sign-Workshop/raw/refs/heads/main/clock-designer/downloads/Dendrdd_CoolLED_SDK_v0.8.0.zip) |

22 panel sizes, 18 themes and 12 clock formats remain supported. Existing native protocol, encoders and saved layouts are retained. No native iOS app; iPhone users can use a compatible web Bluetooth browser (Bluefy), and Safari can preview.

Validation: Android compiled, aligned, signed with the same certificate, nine model/protocol/connection-state JVM tests passed (including 4,752 theme/format/profile combinations). Raspberry Pi passed 48 software tests. All eight JavaScript regression scripts passed, with focused mocked flow tests for recovery, screen off, mandatory HELLO acknowledgment, visual confirmation, changed sign/size and offline preview. These are software and mock tests; the actual Android device, physical sign and iPhone have not been tested. The SuperClock font is not included.
