# Firebase Cloud Database Setup

This project uses **Google Firebase Firestore** so jobs are stored in the cloud and shared across all phones and computers.

## Step 1 — Create a Firebase project

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → name it e.g. `karshaka-seva` → Continue → Create project

## Step 2 — Create Firestore database

1. In the left menu, click **Build** → **Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode** (for learning) → pick a region close to India (e.g. `asia-south1` Mumbai)
4. Click **Enable**

## Step 3 — Register your web app

1. Project overview (home) → click the **Web** icon `</>`
2. App nickname: `Karshaka Seva` → Register app
3. Copy the `firebaseConfig` object values

## Step 4 — Add keys to this project

1. Open `firebase-config.js` in this folder
2. Replace `YOUR_API_KEY`, `YOUR_PROJECT_ID`, etc. with your real values:

```javascript
window.firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123",
};
```

3. Save the file and refresh the website

You should see **Cloud sync on** in the header (green badge).

## Step 5 — Publish security rules

1. In Firebase Console → **Firestore Database** → **Rules**
2. Copy the contents of `firestore.rules` from this project
3. Paste into the rules editor → **Publish**

> Test mode expires after 30 days. Use `firestore.rules` for safer rules before going live.

## Step 6 — Create Firestore index (if prompted)

When you first load jobs, Firebase may ask for an index on `createdAt`.

1. Open the link in the browser error message, or go to Firestore → **Indexes**
2. Click **Create index** if shown: Collection `jobs`, field `createdAt` Descending

## Deploy the website (optional)

Host on **Firebase Hosting** (free):

```bash
npm install -g firebase-tools
firebase login
firebase init
# Choose: Firestore, Hosting — public folder = current directory
firebase deploy
```

Or host on GitHub Pages / Netlify — upload all files including `firebase-config.js`.

## How it works

| Status | Meaning |
|--------|---------|
| **Cloud sync on** | Firebase connected; jobs load and save to cloud |
| **Local only** | `firebase-config.js` not set; jobs stay on this device only |

- New jobs from farmers are saved to collection `jobs`
- Workers see jobs in real time (no refresh needed)
- Demo jobs are added once when the cloud database is empty

## Free tier

Firebase Spark (free) includes enough reads/writes for a small farmer app. Monitor usage in Firebase Console → Usage.

## Troubleshooting

- **Permission denied** → Publish `firestore.rules` (Step 5)
- **Index required** → Create index from the error link (Step 6)
- **Local only** → Check `firebase-config.js` has real keys, not `YOUR_API_KEY`
- **CORS / file://** → Run a local server (`python -m http.server 8080`) instead of double-clicking HTML
