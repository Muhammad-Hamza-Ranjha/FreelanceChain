const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { applicationDefault, cert, getApps, initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const iterations = 100000;

function loadEnvFile(fileName) {
  const envPath = path.join(process.cwd(), fileName);

  if (!fs.existsSync(envPath)) {
    return;
  }

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);

  for (const line of lines) {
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
    if (!serviceAccount.projectId || !serviceAccount.clientEmail || !serviceAccount.privateKey) {
      throw new Error("FIREBASE_SERVICE_ACCOUNT_BASE64 is missing required service account fields.");
    }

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

  throw new Error(
    "Firebase Admin credentials are missing. Add FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY to .env.local, or set FIREBASE_SERVICE_ACCOUNT_BASE64.",
  );
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, Buffer.from(salt, "hex"), iterations, 32, "sha256")
    .toString("hex");

  return `pbkdf2-sha256$${iterations}$${salt}$${hash}`;
}

function avatarFromName(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

async function main() {
  loadEnvFile(".env.local");
  loadEnvFile(".env");

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = process.env.ADMIN_NAME?.trim() || "FreelanceChain Admin";

  if (!email || !email.includes("@")) {
    throw new Error("Set ADMIN_EMAIL to a valid admin email address.");
  }

  if (password.length < 8) {
    throw new Error("Set ADMIN_PASSWORD to a password with at least 8 characters.");
  }

  initializeFirebaseAdmin();

  const firestore = getFirestore();
  const users = firestore.collection("users");
  const existingSnapshot = await users.where("email", "==", email).get();
  const now = new Date().toISOString();
  const existingDoc = existingSnapshot.docs[0];
  const existing = existingDoc?.data() || {};
  const id = existingDoc?.id || `user-${crypto.randomUUID().slice(0, 8)}`;
  const admin = {
    id,
    name,
    email,
    passwordHash: hashPassword(password),
    role: "admin",
    walletAddress: existing.walletAddress || "",
    kycStatus: "VERIFIED",
    fraudScore: 0,
    bio: existing.bio || "Platform administrator",
    skills: Array.isArray(existing.skills) ? existing.skills : [],
    avatar: avatarFromName(name) || "AD",
    createdAt: existing.createdAt || now,
  };

  await users.doc(id).set(admin, { merge: true });
  await Promise.all(existingSnapshot.docs.slice(1).map((doc) => doc.ref.delete()));

  console.log(`Admin account saved to Firestore: ${email}`);
  console.log(`Document: users/${id}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
