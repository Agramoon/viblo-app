# Viblo app

Native iOS and Android app built with Expo SDK 58, Expo Router and TypeScript — one codebase,
rebuilt from the viblo.ai landing page (same colours, type and sections) as native screens.

## Screens

- **Home** — hero, supported platforms, benefits, 3-step workflow, before/after, stats
- **Features** — the 12 features in three groups; tap one for its detail screen
- **Reviews**, **Pricing** (monthly/annual), **Help** (FAQ and links)

Navigation uses the system tab bar on each platform (`src/app/(tabs)/_layout.tsx`); the web preview
uses a stand-in bar (`_layout.web.tsx`). Touch feedback, the pricing switch and stack headers follow
each platform's own conventions.

## Run locally

```
npm install
npx expo start --web     # browser preview
npx expo start           # scan the QR code with Expo Go on a phone
```

## Checks

```
npm run typecheck
npm run lint
```

## Cloud builds (EAS)

Profiles in `eas.json`: `production` (store builds), `preview` (installable Android APK),
`simulator` (iOS simulator build). Free-plan builds are limited — batch changes, build once per platform.

```
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --profile preview --platform android
```

## Media

Nothing is copied from the website. See [MEDIA_CREDITS.md](MEDIA_CREDITS.md).

## Before a store release

- FAQ answers in `src/content/site.ts` are drafts; replace with the official wording.
- App icon and splash are still the Expo template's.
- `ios.bundleIdentifier` and `android.package` are not set yet.
- The app needs real in-app functionality to pass App Store / Play review.
