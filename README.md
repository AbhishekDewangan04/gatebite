# Gatebite

Hostel group food ordering built with TanStack Start, React, and Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

## Environment variables

Copy `.env.example` to `.env`:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_SHOW_TEST_LOGIN`

When the Firebase values are empty, Gatebite stores data in `localStorage` and supports the test user login when `VITE_SHOW_TEST_LOGIN` is not `"false"`. When all four Firebase values are set, it uses Firebase Google Sign-In and Cloud Firestore.

## Build and lint

```bash
npm run lint
npm run build
```
