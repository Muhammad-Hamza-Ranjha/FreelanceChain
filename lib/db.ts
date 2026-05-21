export const dbStatus = {
  provider: "firebase-firestore",
  projectEnv: "FIREBASE_PROJECT_ID",
  credentials:
    "FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY, or FIREBASE_SERVICE_ACCOUNT_BASE64",
  note: "Route handlers read and write Firebase Firestore. Local smoke tests use an in-memory test database only when FIREBASE_USE_MEMORY_DB=1 is set.",
};
