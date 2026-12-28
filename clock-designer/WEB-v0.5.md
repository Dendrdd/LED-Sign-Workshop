# Clock Designer Web v0.5 — expanded panel catalog (2026-12-27)

The panel selector and sign registration now include 22 native landscape resolutions:
- 12 pixels high: 36, 48
- 16 pixels high: 32, 64, 96, 144, 192
- 20 pixels high: 64 (legacy; manufacturer representative indicated it may no longer be produced)
- 24 pixels high: 48, 64, 96, 144, 192, 240, 288
- 32 pixels high: 64, 96, 128, 160, 192, 224, 256

Source: CoolLED1248 product catalog (https://www.coolled1248.com/products/) and manufacturer representative's confirmation reported by Dave. All 22 are enabled for normal native clock, identification and icon uploads using existing physical-size confirmation. Newly added sizes are hardware-unverified. For 36×12, Whole Story omits the year to preserve readable time and date. Other optional fields and side-by-side icons must fit, as before. Registered designs and existing five profiles are preserved; no changes to timer or power commands. Other platform downloads remain at their previous versions.

## Software validation
- 2,112 format/theme combinations; 594 centered icon programs; 22 identification programs, with packet length and reconstructed encoded payload verified.
- All five original model profiles match the saved native-program and preview checksums (including expected rejected layouts).
- Original five-profile preset and icon output hashes match prior baseline.
- Mock UI: all 22 sizes can register and enable clock, identify, and center icon uploads after physical-size confirmation; offline upload remains disabled.
- Mock BLE transport, native timers, power, brightness, orientation and read-back passed. Real BLE and browser/device compatibility on newly added panels require hardware testing; headless browser unavailable in validation environment.

Run `node test-catalog.cjs` from this directory for the 22-profile native program test. Existing app downloads are not upgraded by this web release.
