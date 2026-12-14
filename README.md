# 1206 Muttrah Square — Site Command Center (PWA) v7.0

GitHub Pages frontend for the `1206 Site Dashboard` Google Sheet, served by the Apps Script web app in the private GoogleScript repo.

## Security
- No project data, sheet IDs, deployment IDs or keys are stored in this repository.
- v7 sign-in: each person signs in with Google (Firebase Auth). The server checks the sign-in and the Users tab, and sends each role only the tabs and data it may see.
- The Firebase web settings are read from the backend (`?action=config`, served from Script Properties), never committed here.
- The old PIN is no longer used by this page.

## First launch (iPad / iPhone)
1. Open the link the Construction Manager sends (it fills in the backend URL), or open the GitHub Pages URL and paste the Web App URL under **API Setup**.
2. Tap **Sign in with Google** and pick the account listed in the Users tab.
3. Tap **Share → Add to Home Screen**. Open the Home Screen app once while online and sign in again there (iOS keeps its storage apart from Safari).
