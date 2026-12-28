# LED Sign Workshop — 22 panel profiles and favorites
- All 22 native landscape panel sizes from CoolLED product information. Existing 64×32 Tidbyt geometry remains available.
- Save a named sign or save as a starred favorite. Its artwork, frames, delays and native dimensions are stored in the current browser; open a favorite to restore them. Starred entries appear first, and can be unstarred without deleting a sign.
- The last supported panel size is remembered on this browser, including after a reload. Existing browser-saved signs migrate safely when saved. Download a project for portable backup.
- Fixed the GIF frame descriptor for widths above 255 pixels. Exported files remain at native pixel resolution (no stretching).
- Workshop's service worker now refreshes its own assets first when online and does not intercept the separate Clock Designer.
- Tested: 22 grid/PNG canvas dimensions; GIFs decoded via Pillow as two full-size frames with correct delays and colors for all 22 resolutions; saved favorites and dimensions, reload, toggling and previous library migration; service worker cache isolation/offline fallback (simulated). Physical sign import has not been tested for all sizes.

Run `node test-workshop.cjs` and `node test-service-worker.cjs`. GIF samples are generated in test-exports/ for independent decoding.
