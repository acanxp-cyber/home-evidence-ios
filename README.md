# Home Evidence — iOS

Evidence management for US landlords: move-in / move-out photo records, appliance inventory,
utility meter readings, contract vault and one shareable ZIP. iPhone and iPad only; data stays
on device.

This repository exists so the app can be built **without a Mac**: GitHub Actions runs
`macos-15`, archives with the distribution certificate, exports the IPA and uploads it to
App Store Connect.

## Where things are

| Path | What |
|---|---|
| `src/` | React + TypeScript web app (all product logic, tests, export engine) |
| `ios/` | Capacitor 7 Xcode project, StoreKit 2 bridge, app icon |
| `appstore/` | Metadata, screenshots, privacy policy, export options |
| `scripts/apple-signing/` | Windows-only signing helpers (CSR, p12) |
| `docs/` | Support + privacy pages published by GitHub Pages |
| `.github/workflows/` | `ios-release.yml` (build + upload), `pages.yml` |

## Local development

```bash
npm install
npm run dev        # http://localhost:5173
npm test -- --run
npm run build
npx cap sync ios
```

## Release without a Mac

Read `appstore/github-no-mac.md`. Short version:

1. Create the CSR and p12 on Windows (`scripts/apple-signing/`).
2. Sign the certificate and create the App Store provisioning profile in the developer portal.
3. Create an App Store Connect API key.
4. `scripts/publish-github.ps1` creates the private repo and pushes.
5. Add 8 secrets, run **iOS Release**, watch the build land in TestFlight.

## Product notes

- Free plan covers one property completely. Portfolio (unlimited properties) is the only paid unlock.
- In-app purchase is the only payment path — App Store guideline 3.1.1.
- A SHA-256 hash proves file integrity, not capture time, place or authorship. The UI and every
  export say so.
