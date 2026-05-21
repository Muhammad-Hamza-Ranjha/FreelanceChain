const fs = require("node:fs");
const path = require("node:path");
const { applicationDefault, cert, getApps, initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const knownDummyNames = new Set([
  "Maya Chen",
  "Omar Wells",
  "Sara Khan",
  "Leo Park",
  "Amara Stone",
  "Eli Morgan",
  "Nova Labs",
  "Aster Finance",
  "CloudPeak",
  "MetaMint",
  "Orbit DAO",
  "Axel Frost",
  "Rina Holt",
  "Dax Porter",
  "Lena Cruz",
  "Noah Blake",
  "Iris Vale",
  "Kenji Mori",
]);

const knownDummyGigIds = new Set([
  "chain-audit",
  "ai-brand-kit",
  "web3-dashboard",
  "token-video",
  "growth-sprint",
  "security-hardening",
]);

const knownDummyContractIds = new Set(["CON-2048", "CON-1982", "CON-1870", "contract-2048", "contract-1982", "contract-1870"]);
const knownDummyTitles = [
  "Smart contract audit for DeFi protocols",
  "AI-powered brand identity and landing page",
  "Web3 analytics dashboard with wallet login",
  "Explainer video for token launch campaign",
  "Crypto community growth sprint",
  "Fraud-resistant account security review",
  "Protocol audit sprint",
  "Marketplace frontend build",
  "Token launch video",
  "Escrow analytics cleanup",
  "Wallet onboarding redesign",
  "Smart contract test harness",
];

function loadEnvFile(fileName) {
  const envPath = path.join(process.cwd(), fileName);

  if (!fs.existsSync(envPath)) {
    return;
  }

  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();

    if (!key || process.env[key] !== undefined) {
      continue;
    }

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  }
}

function normalizePrivateKey(privateKey) {
  return privateKey.replace(/\\n/g, "\n");
}

function serviceAccountFromBase64() {
  const encoded = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64?.trim();

  if (!encoded) {
    return null;
  }

  const account = JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));

  return {
    projectId: account.project_id || account.projectId,
    clientEmail: account.client_email || account.clientEmail,
    privateKey: account.private_key || account.privateKey,
  };
}

function initializeFirebaseAdmin() {
  if (getApps().length) {
    return;
  }

  const serviceAccount = serviceAccountFromBase64();
  const projectId =
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();

  if (serviceAccount) {
    initializeApp({
      credential: cert({
        projectId: serviceAccount.projectId,
        clientEmail: serviceAccount.clientEmail,
        privateKey: normalizePrivateKey(serviceAccount.privateKey),
      }),
    });
    return;
  }

  if (projectId && clientEmail && privateKey) {
    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey: normalizePrivateKey(privateKey),
      }),
    });
    return;
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    initializeApp({
      credential: applicationDefault(),
      projectId,
    });
    return;
  }

  throw new Error("Firebase Admin credentials are missing in .env.local.");
}

function includesKnownTitle(value) {
  return knownDummyTitles.some((title) => String(value ?? "").includes(title));
}

function isDummyUser(data) {
  const email = String(data.email ?? "").toLowerCase();
  const name = String(data.name ?? "");

  return (
    email.startsWith("smoke+") ||
    email.endsWith("@freelancechain.test") ||
    name.startsWith("Smoke ") ||
    knownDummyNames.has(name)
  );
}

function isDummyRecord(collectionName, id, data) {
  if (collectionName === "users") {
    return isDummyUser(data);
  }

  if (collectionName === "gigs") {
    return knownDummyGigIds.has(id) || includesKnownTitle(data.title);
  }

  if (collectionName === "contracts") {
    return knownDummyContractIds.has(id) || includesKnownTitle(data.title);
  }

  if (collectionName === "milestones" || collectionName === "messages" || collectionName === "transactions") {
    return knownDummyContractIds.has(String(data.contractId ?? ""));
  }

  if (collectionName === "reviews") {
    return includesKnownTitle(data.comment);
  }

  if (collectionName === "fraudAlerts") {
    return [
      "Repeated payment routing changes",
      "Identity mismatch across devices",
      "Unusual contract cancellation rate",
      "Low signal profile variance",
    ].includes(String(data.detectedPattern ?? ""));
  }

  if (collectionName === "proposals") {
    return includesKnownTitle(data.title);
  }

  return false;
}

async function deleteRefs(firestore, refs) {
  let deleted = 0;

  for (let index = 0; index < refs.length; index += 450) {
    const batch = firestore.batch();
    const chunk = refs.slice(index, index + 450);

    for (const ref of chunk) {
      batch.delete(ref);
    }

    await batch.commit();
    deleted += chunk.length;
  }

  return deleted;
}

async function main() {
  loadEnvFile(".env.local");
  loadEnvFile(".env");
  initializeFirebaseAdmin();

  const firestore = getFirestore();
  const collections = [
    "users",
    "gigs",
    "contracts",
    "milestones",
    "transactions",
    "messages",
    "reviews",
    "fraudAlerts",
    "notifications",
    "proposals",
  ];
  const refsToDelete = [];

  for (const collectionName of collections) {
    const snapshot = await firestore.collection(collectionName).get();

    for (const doc of snapshot.docs) {
      if (isDummyRecord(collectionName, doc.id, doc.data())) {
        refsToDelete.push(doc.ref);
      }
    }
  }

  const deleted = await deleteRefs(firestore, refsToDelete);
  console.log(`Removed ${deleted} dummy/test Firestore document(s).`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
