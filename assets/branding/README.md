# Original RIDE branding handoff

Status: **common/iOS icon and native logo splash configured** (14 December 2026). The owner supplied `Ride logo.png` and `mobile-splashscreen.png`, confirmed those were the available originals, and explicitly approved mechanical preparation of the square icon and use of the logo for the centered splash. The original files are unchanged. Android adaptive assets and the web favicon remain Expo placeholders; native visual sign-off is pending.

## Active files and preparation

| File | Verified format and dimensions | Use |
| --- | --- | --- |
| `Ride logo.png` | PNG RGBA, 3223 × 2303, transparent | Supplied original logo, preserved |
| `mobile-splashscreen.png` | PNG RGB, 5198 × 11243 | Supplied portrait composition, preserved and unused; not a centered native logo asset |
| `icon.png` | PNG RGB, 1024 × 1024, fully opaque | `expo.icon` and `expo.ios.icon`; replaces the iOS Expo Icon Composer override |
| `splash-logo.png` | PNG RGBA, 3223 × 2303, transparent | Byte-identical copy of `Ride logo.png`; native splash on both platforms |

The icon was prepared with the already-installed `jimp-compact` image library: proportionally resize the original logo to **768 × 549** using bicubic interpolation, center it at **(128, 238)** on an opaque **1024 × 1024** `#101512` canvas, and encode RGB PNG (colour type 2). No crop, stretch, recolouring, redrawing or baked rounded corners. The transparent splash retains the original dimensions; a square 1024 source is a recommendation, not a requirement. The installed Expo image pipeline uses `contain` when preparing its square native resources.

Original SHA-256 integrity checks:

- `Ride logo.png` and `splash-logo.png`: `b8cd06e56e83b24082f458f47581b834a9df0b23f0167833074cd52b92ebde12`
- `mobile-splashscreen.png`: `12c62a125971bc48cb01b7221af3af15434ae540820555c5a247f90f7f8893ac`

The existing `expo-splash-screen` plugin now uses `image: "./assets/branding/splash-logo.png"`, `imageWidth: 200`, `resizeMode: "contain"`, and `backgroundColor: "#101512"`. Existing `expo-router` and `expo-secure-store` plugins, their order, `rideapp` scheme, appearance, experiments, Android configuration, web configuration, authentication and navigation are preserved. No legacy `expo.splash` configuration or artificial splash delay was added.

## Verification — 14 December 2026

- All active configured PNG paths exist and decode. The new icon is square, RGB and fully opaque with carbon corner pixels. The splash is an exact copy of the supplied logo; hashes confirm both originals were preserved.
- `npx expo config --type introspect --json` passes for iOS/Android, resolving SDK **58.0.0**, Expo **58.1.3** and SplashScreen **58.0.15**. A structural config comparison confirms only the common/iOS icon paths and splash image/width/resizeMode changed.
- `npx tsc --noEmit`, `npx expo install --check`, `npm run lint`, and all **127 tests** pass.
- `npx expo export --platform ios --platform android --output-dir .expo/branding-export` passes for both Hermes bundles. Export/introspection are not signed native builds or physical-device checks.

## Verify on iPhone

1. For an app-flow smoke test, run `npx expo start --clear`, open the project in an SDK 58-compatible Expo Go, and check login/restoration → Explore → detail → Saved → Account. Expo Go retains its own installed home-screen icon and does not faithfully show the configured native splash. Fast Refresh or an OTA update cannot replace native launcher/splash assets.
2. Verify branding in a **new preview or production iOS build**, installed as RIDE. Development clients have their own launch UI and are not final splash evidence. This checkout has no `eas.json` or iOS bundle identifier yet; choose the real app identifier and configure the EAS project/signing before building. From Windows, the owner can use EAS cloud builds with Apple Developer signing access; local iOS compilation needs macOS/Xcode.
3. For an owner-operated EAS preview: run `npx eas-cli@latest build:configure`, retain/create a `preview` profile with `"distribution": "internal"` and no development client, register the iPhone with `npx eas-cli@latest device:create`, then run `npx eas-cli@latest build --platform ios --profile preview`. Supply the existing public Supabase configuration to the build environment as described in [AUTH_SETUP.md](../../docs/AUTH_SETUP.md). These commands configure/upload/build externally and were **not run** in this task.
4. Install the resulting build on its registered iPhone. Inspect the RIDE home-screen icon, force-close RIDE and cold-launch it: the full logo should be centered, uncropped and proportional on carbon, followed by the existing auth/session flow. Check light/dark device appearance and repeat signed out and signed in; also smoke-test the existing `rideapp` callbacks in the native build.
5. Record device, iOS version, build identifier, date and icon/splash screenshots in [FINAL_READINESS.md](../../docs/FINAL_READINESS.md). Current physical-device result: **pending**.

Sources: [SDK 58 SplashScreen plugin](https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/), [Expo icon/splash testing limitations](https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/), [preview build profiles](https://docs.expo.dev/build/eas-json/#preview-builds), [iPhone internal distribution](https://docs.expo.dev/build/internal-distribution/).

## Future complete asset handoff — reference specifications

The original specification and future merge example below are retained for missing Android/web exports. They are **not the current active configuration**. The approved rectangular `splash-logo.png` described above supersedes the proposed `splash.png`; do not rename or regenerate it just to match the older example.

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
