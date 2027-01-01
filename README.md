# BillPro

Android app that estimates Sri Lankan household electricity and water bills from meter readings. In development, not released yet.

- [PRODUCT.md](PRODUCT.md): what it does and for whom
- [DESIGN.md](DESIGN.md): how it looks and moves
- [ROADMAP.md](ROADMAP.md): milestones and how we work

## Run it

Needs Node 24 or newer.

```
npm ci
npm run dev
```

Checks: `npm run check`, `npm test`, `npm run build`.

## Android

Needs Android Studio 2026.1.4 or newer, with `ANDROID_HOME` pointing to its SDK.

```
npm run android
npx cap run android
```

Every pull request also builds a debug APK, attached to its "Check" run.

BillPro is an independent app. It is not affiliated with, endorsed by or representing the Government of Sri Lanka, PUCSL, EDL, CEB, LECO or NWSDB.

## Firebase

Usage and crash reports go to the Firebase project `billprolk`. The app builds and runs without it. To include it, save the Android config as `android/app/google-services.json`. Git ignores that file: never commit it.

`src/reports.ts` lists every event. Readings, units, amounts and months are never sent.
