# Viblo app

Native iOS and Android app built with Expo SDK 58, Expo Router and TypeScript — one codebase,
rebuilt from the viblo.ai landing page (same colours, type and sections) as native screens.

## App rules

No log in, no sign up, no prices — no such screens, buttons, links or copy. Onboarding on first launch
(4 pages, skippable, remembered). Designed for iPhone 18 Pro (402 × 874 pt, safe areas 62 / 34 pt).
Only CC0 / public-domain or AI-generated media.

## Screens

- **Onboarding** — first launch only; replay it from Help → Show the intro again
- **Home** — hero, platforms, benefits, 3-step workflow, feature carousel, before/after, creator reviews, stats
- **Features** — 12 features in three groups; tap one for its detail screen (pushed inside the tab, swipe back)
- **Reviews** — creator testimonials
- **Help** — FAQ, links to viblo.ai pages, app intro and version

iOS uses the system tab bar, large titles that collapse on scroll, swipe-back and haptics. The web preview
draws the app inside an iPhone 18 Pro frame at exact size (`src/components/device-frame.web.tsx`) with a
stand-in tab bar (`src/app/(tabs)/_layout.web.tsx`).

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
- The app is a feature showcase with no in-app tools; App Store review may reject that under guideline 4.2.
