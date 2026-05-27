# Farmer Mitra (రైతు మిత్ర)

Bilingual (Telugu + English) website connecting **farmers** who need workers with **workers** looking for farm jobs.

## Features

- Language + role selection on open (Farmer / Worker)
- Different screens for farmers (post jobs) and workers (browse jobs)
- **Firebase Firestore** cloud database — jobs sync across devices
- Call & WhatsApp farmers from job cards
- Falls back to local storage if Firebase is not configured

## Quick start

1. Open `index.html` in a browser, or run:

```powershell
Set-Location "path\to\persoal project"
python -m http.server 8080
```

2. Visit `http://localhost:8080`

## Cloud database setup

See **[FIREBASE_SETUP.md](FIREBASE_SETUP.md)** for step-by-step Firebase setup.

1. Create a Firebase project
2. Enable Firestore
3. Copy your config into `firebase-config.js`
4. Publish `firestore.rules` in Firebase Console

Until then, the app works in **Local only** mode on each device.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Pages and layout |
| `styles.css` | Design |
| `i18n.js` | Telugu & English |
| `app.js` | UI logic |
| `db.js` | Cloud + local database |
| `firebase-config.js` | Your Firebase keys |
| `firestore.rules` | Database security rules |

## License

Free to use and modify.
