# Original RIDE branding handoff

Status: **awaiting original supplied artwork** (12 December 2026). This directory is the destination for approved RIDE exports. No finished image has been generated, copied from Expo or represented as approved. Do not rename the moodboard or a placeholder into one of these files. Existing active Expo images remain temporary and block final branding sign-off.

## Exact delivery paths and sizes

The dimensions below are RIDE's concrete export specification. Expo does **not** mandate one source pixel size for every asset: recommendations and platform requirements are distinguished below. Export raster files as PNG, sRGB, at the exact requested canvas dimensions; no JPEG/SVG renamed to `.png`.

| Path relative to project root | Deliver | Requirement / reason |
| --- | --- | --- |
| `assets/branding/icon.png` | **1024 × 1024 PNG**, opaque square, no baked rounded corners | Common launcher + iOS raster icon. Expo recommends 1024; iOS square/nontransparent artwork is required. OS applies its mask. |
| `assets/branding/android-foreground.png` | **432 × 432 PNG**, transparent canvas | RIDE export choice: Android's 108dp adaptive layer at 4×. Keep essential artwork inside the central **264 × 264 px** safe region (66dp); minimum recommended mark bounds **192 × 192 px** (48dp). Respect the safe mask, not just its bounding square. |
| `assets/branding/android-monochrome.png` | **432 × 432 PNG**, single-colour silhouette on transparency | Same adaptive canvas and safe region; Android 13+ themed-icon mask. No colour gradient or baked background. |
| `assets/branding/android-background.png` | Optional **432 × 432 PNG**, opaque edge-to-edge | Only if original background artwork is supplied. Must match foreground dimensions. Otherwise use carbon `#101512` and omit `backgroundImage` entirely. |
| `assets/branding/splash.png` | **1024 × 1024 PNG**, transparent canvas, centred original RIDE mark | Expo recommends 1024 square and transparency; PNG is required by its splash pipeline. This is a logo canvas, not a full-screen phone screenshot. Proposed display width is 200 logical units with `contain`; validate actual appearance on both platforms. |
| `assets/branding/favicon.png` | **48 × 48 PNG** | RIDE web-preview delivery choice, not a universal SDK-mandated size. Check readability at 16/32px. |

Optional iOS alternative: supply a complete `assets/branding/RIDE.icon/` Apple Icon Composer directory, including its `icon.json` and referenced layers. A `.icon` is a directory/package, **not** a raster with one image dimension. SDK 58 supports it. Do not rename `icon.png` to `.icon`. The straightforward handoff above uses `icon.png` for iOS; this deliberately replaces the current `assets/expo.icon` override once artwork exists. Separate dark/tinted PNG variants are optional, not silently synthesized.

Sources: [Expo icon/splash guidance](https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/), [SDK 58 app configuration](https://docs.expo.dev/versions/v58.0.0/config/app/), [SDK 58 SplashScreen plugin](https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/), [Android adaptive layer/safe-area requirements](https://developer.android.com/develop/ui/compose/system/icon_design_adaptive). The 432/264/192px values are the 4× conversions of Android's 108/66/48dp design dimensions.

## Configuration to apply only after files exist and are inspected

This is a **partial merge example**, not a second active app config. Keep all existing settings/plugins, especially `rideapp`, Expo Router and SecureStore. Do not point the running app at absent files.

```json
{
  "expo": {
    "name": "RIDE",
    "icon": "./assets/branding/icon.png",
    "backgroundColor": "#101512",
    "ios": { "icon": "./assets/branding/icon.png" },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/branding/android-foreground.png",
        "monochromeImage": "./assets/branding/android-monochrome.png",
        "backgroundColor": "#101512"
      }
    },
    "web": { "favicon": "./assets/branding/favicon.png" },
    "plugins": [
      "expo-router",
      ["expo-splash-screen", {
        "image": "./assets/branding/splash.png",
        "imageWidth": 200,
        "resizeMode": "contain",
        "backgroundColor": "#101512"
      }],
      "expo-secure-store"
    ]
  }
}
```

When using the solid adaptive background, **remove the old `backgroundImage` property**; it overrides `backgroundColor`. Replace `ios.icon` too, or the Expo Icon Composer asset continues to override the common RIDE icon. If approved background artwork exists, set `backgroundImage` to its branding path instead. Configure partial deliveries only for the supplied/inspected files and report the remaining placeholders honestly.

## Review before release

1. Inspect original authorship/design, actual PNG dimensions/transparency and padding; retain the approved carbon/forest/lime identity. No finished artwork is inferred from filenames.
2. Update only the relevant active `app.json` references; verify all paths, including any Icon Composer layers. Keep the existing name, slug, version, scheme, portrait and dark settings unless separately requested.
3. Rerun lint, tests, TypeScript, Expo compatibility and native bundle exports. Native asset/config changes require a rebuilt app; Fast Refresh does not replace launcher assets.
4. On actual iOS/Android builds, inspect home-screen icon, Android round/squircle/themed masks and splash cold launch. Expo Go and development builds do not fully reproduce production splash behaviour; use a preview/release build for final sign-off.
5. Record device/build/date and screenshots in `docs/FINAL_READINESS.md`; remove obsolete placeholder references only after replacements are verified. No native build, upload or publishing was performed in this handoff.
