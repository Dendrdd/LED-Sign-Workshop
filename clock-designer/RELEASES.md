# Dendrdd Clock Designer — Current matched release

December 29, 2026

## A note from the developer

I created Dendrdd Clock Designer for CoolLED sign owners who want to design their own everyday clocks rather than use the holiday-themed clocks currently offered in the CoolLED1248 app.

I asked CoolLED to add more plain, customizable clock options. My impression from our discussions was that the company did not see much demand for them. I believed there was an audience for everyday shelf and desk clocks, so I decided to develop this independent application myself.

Feel free to [contact me through GitHub](https://github.com/Dendrdd) or [open an issue](https://github.com/Dendrdd/LED-Sign-Workshop/issues) if you have any questions or suggestions.

— Dave (Dendrdd)

## Current public downloads

| Platform | Current version |
|---|---|
| Android | [v0.17 APK](downloads/Dendrdd_Clock_Designer_v0.17.apk) · [source](downloads/Dendrdd_Clock_Designer_Source_v0.17.zip) |
| Web / compatible iPhone browser | [Live v0.6.2 web app](https://dendrdd.github.io/LED-Sign-Workshop/clock-designer/) · [ZIP](downloads/Dendrdd_Clock_Designer_Web_v0.6.2.zip) |
| Raspberry Pi | [v0.8.2 ZIP](downloads/Dendrdd_Clock_Designer_Pi_v0.8.2.zip) |
| Developer SDK | [v0.8.0 ZIP](downloads/Dendrdd_CoolLED_SDK_v0.8.0.zip) |

All three apps expose the same 22 panel sizes, 18 color themes (including the RGB color combinations), 12 clock formats (including field and option values), and native clock, inventory, icon, device control and scheduling functions. Web Bluetooth requires a compatible browser. Android visual layout was rebuilt to bring the designer first, show the counts and theme swatches, and collapse custom controls. Raspberry Pi uses the same sorted panel catalog, color-pair swatches, and a corrected installer validation for 22 sizes.

## December 29 community update

Android v0.17, web v0.6.2 and Raspberry Pi v0.8.2 include a bundled [workshop README](WORKSHOP-README.html) and [optional visitor survey](VISITOR-SURVEY.md). Both are offered on the introduction screen. The existing clock catalog, encoders, BLE protocols, inventory and scheduling logic have not changed. Surveys open only when the user chooses the link.

## Validation and release control

Android v0.16 was physically tested and approved by Dave on December 28. Android v0.17 was freshly compiled, aligned and signed with the same verified certificate (versionCode 17), includes the README and survey assets, and passed 4,752 theme/format/profile test combinations plus clock, parity and BLE framing regressions. The Pi v0.8.2 package passed all 43 existing regression tests; its installer preserves user settings and copies the included documents. The web v0.6.2 package passed all seven existing regression suites. The offline web package includes the exact current Android and Raspberry Pi downloads. The latest actual hardware UI and Bluetooth operation have not been independently retested; software regression results are not a substitute for physical validation.

Only current releases are linked from the main branch. Historical commits and previously downloaded copies may still exist.

[Release manifest](release-manifest.json) · [SHA-256 checksums](downloads/SHA256SUMS.txt)

Future releases must verify all three versions against the shared catalog, run platform regressions, ensure the APK preserves its signing identity, and check both README and optional survey links. Private signing material is never distributed.
