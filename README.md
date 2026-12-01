# Viblo app

Native iOS and Android app built with Expo SDK 58, Expo Router and TypeScript — one codebase.
Viblo is an AI short-form video creator, styled after the viblo.ai landing page (same colours and type).

## App rules

No log in, no sign up, no prices — no such screens, buttons, links or copy. Onboarding on first launch
(4 pages, skippable, remembered). Designed for iPhone 18 Pro (402 × 874 pt, safe areas 62 / 34 pt).
Only CC0 / public-domain or AI-generated media.

## Screens

- **Onboarding** — first launch only; replay it from Settings → Show the intro again
- **Create** — a prompt box, quick starts and all 12 tools (Video Ranking, Video Commentary, AI Video Generator,
  AI Image Generator, Auto Clipping, Split Screen, Project Editor, Auto Highlights, AI Voiceover Generator,
  AI Voice Narration, Video Transcriber, Video Ranking Insights)
- **New project flow** — the tool's input step (pick clips from the phone, write a script, or describe the video),
  then a simulated AI pass, then straight into the editor
- **Editor** — preview, timeline, captions, voice, music, layout, insights and export
- **Projects** — every video on this phone in a grid (All / Drafts / Exported); rename, duplicate or delete from
  each card's menu
- **Settings** — defaults for new projects (platform, voice, caption style, captions and voiceover on/off),
  storage, questions and answers, the app intro, support and legal pages

The AI is simulated on the device: there is no backend and no account. Projects and settings are saved on the
phone only (AsyncStorage), and voices use the phone's own text-to-speech.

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
