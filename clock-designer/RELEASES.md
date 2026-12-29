# Dendrdd Clock Designer — Current matched release

December 28, 2026

## A note from the developer

I created Dendrdd Clock Designer for CoolLED sign owners who want to design their own everyday clocks rather than use the holiday-themed clocks currently offered in the CoolLED1248 app.

I asked CoolLED to add more plain, customizable clock options. My impression from our discussions was that the company did not see much demand for them. I believed there was an audience for everyday shelf and desk clocks, so I decided to develop this independent application myself.

Feel free to [contact me through GitHub](https://github.com/Dendrdd) or [open an issue](https://github.com/Dendrdd/LED-Sign-Workshop/issues) if you have any questions or suggestions.

— Dave (Dendrdd)

## Current public downloads

| Platform | Current version |
|---|---|
| Android | [v0.16 APK](downloads/Dendrdd_Clock_Designer_v0.16.apk) · [source](downloads/Dendrdd_Clock_Designer_Source_v0.16.zip) |
| Web / compatible iPhone browser | [Live v0.6.1 web app](https://dendrdd.github.io/LED-Sign-Workshop/clock-designer/) · [ZIP](downloads/Dendrdd_Clock_Designer_Web_v0.6.1.zip) |
| Raspberry Pi | [v0.8.1 ZIP](downloads/Dendrdd_Clock_Designer_Pi_v0.8.1.zip) |
| Developer SDK | [v0.8.0 ZIP](downloads/Dendrdd_CoolLED_SDK_v0.8.0.zip) |

All three apps expose the same 22 panel sizes, 18 color themes (including the RGB color combinations), 12 clock formats (including field and option values), and native clock, inventory, icon, device control and scheduling functions. Web Bluetooth requires a compatible browser. Android visual layout was rebuilt to bring the designer first, show the counts and theme swatches, and collapse custom controls. Raspberry Pi uses the same sorted panel catalog, color-pair swatches, and a corrected installer validation for 22 sizes.

## Validation and release control

The Android v0.16 package was newly compiled, aligned, and signed with the existing certificate and versionCode 16. All 4,752 theme/format/profile combinations passed the Android software regression. Matching names, dimensions, color values and format flags were compared across all three sources, and all 30 visible preset labels were confirmed present in the new APK. Web v0.6 source tests passed; Pi v0.8.0's 43 software tests passed before the v0.8.1 UI-only and installer-check changes. The v0.8.1 Python syntax and install-script syntax were checked. On December 28, Dave confirmed Android v0.16 works correctly; this is the approved Android build. All 43 tests passed when rerun from the exact published Pi v0.8.1 ZIP. The live Web v0.6.1 page displayed all 22 sizes, 18 themes and 12 formats; Rose & Mint, Tick Tock and 288 × 24 were selected successfully in the preview. The offline web ZIP now includes missing regression reference fixtures and passes all seven web test suites. The application code and Android/Pi installers have not changed. Physical operation of the exact Pi build, Web Bluetooth and all newly added panel sizes remains unverified.

Only the current packages are linked and distributed from the main branch. Older downloads were removed from the current catalog. Git history and previously downloaded copies may still exist.

[Release manifest](release-manifest.json) · [SHA-256 checksums](downloads/SHA256SUMS.txt)

Future releases must check actual visible controls against the shared web catalog, run platform regressions, verify the signed APK and archive contents, and update all public links together. Do not publish a mismatched or old archive. Private signing material is not distributed.
