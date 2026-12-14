# 1206 Muttrah Square — Site Command Center (PWA) v7.1

Frontend (GitHub Pages and Firebase Hosting at https://muttrah-1206.web.app) for the `1206 Site Dashboard` Google Sheet, served by the Apps Script web app in the private GoogleScript repo.

## Security
- No project data, sheet IDs, deployment IDs or keys are stored in this repository.
- v7 sign-in: each person signs in with Google (Firebase Auth). The server checks the sign-in and the Users tab, and sends each role only the tabs and data it may see.
- The Firebase web settings are read from the backend (`?action=config`, served from Script Properties), never committed here.
- The old PIN is no longer used by this page.

## First launch (iPad / iPhone)
1. Open the link the Construction Manager sends (it fills in the backend URL), or open the GitHub Pages URL and paste the Web App URL under **API Setup**.
2. Tap **Sign in with Google** and pick the account listed in the Users tab.
3. Tap **Share → Add to Home Screen**. Open the Home Screen app once while online and sign in again there (iOS keeps its storage apart from Safari).

## Deploys
- GitHub Pages: built from `main` automatically.
- Firebase Hosting: `.github/workflows/firebase-hosting.yml` deploys `main` to https://muttrah-1206.web.app. It needs the Actions secret `FIREBASE_SERVICE_ACCOUNT_MUTTRAH_1206` (a service-account JSON with the Firebase Hosting Admin role); without it the job skips with a warning.
- Each address keeps its own sign-in and settings on the device, so open the Construction Manager's link (or paste the Web App URL) once on each.

## v7.1 build notes
- The page loads nothing from other sites. `styles.css` is compiled Tailwind, `vendor/` holds the icon set (Lucide, only the icons the page uses), Firebase Auth compat 10.14.1 and Chart.js 4.4.1 (loaded only when a chart opens).
- After changing classes in `index.html`, run `npm install` once, then `npm run build:css`, and commit `styles.css`. The "Page checks" workflow fails a PR whose `styles.css` is out of date.
- Release: raise `PAGE_VERSION` in `index.html` and `VERSION` in `sw.js` together (the workflow checks they match). The new service worker re-downloads the page files and the open page shows "Tap to update".
- Data is kept on the device in IndexedDB. The first screen opens from that copy; heavy tabs (Work Record, Manpower, Gate, Lookahead, S-Curve, WBS, Quotations, Comply) load when their view opens.
