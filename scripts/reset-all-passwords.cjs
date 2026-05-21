const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { cert, getApps, initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const NEW_PASSWORD = "12345678";
const iterations = 100000;

function loadEnvFile(fileName) {
  const envPath = path.join(process.cwd(), fileName);
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const sep = trimmed.indexOf("=");
    if (sep === -1) continue;
    const key = trimmed.slice(0, sep).trim();
    let value = trimmed.slice(sep + 1).trim();
    if (!key || process.env[key] !== undefined) continue;
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

function normalizePrivateKey(pk) {
  return pk.replace(/\\n/g, "\n");
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, Buffer.from(salt, "hex"), iterations, 32, "sha256")
    .toString("hex");
  return `pbkdf2-sha256$${iterations}$${salt}$${hash}`;
}

async function main() {
  loadEnvFile(".env.local");
  loadEnvFile(".env");

  if (!getApps().length) {
    const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();

    if (!projectId || !clientEmail || !privateKey) {
      throw new Error("Missing Firebase credentials in .env.local");
    }

    initializeApp({
      credential: cert({ projectId, clientEmail, privateKey: normalizePrivateKey(privateKey) }),
    });
  }

  const firestore = getFirestore();
  const snapshot = await firestore.collection("users").get();

  if (snapshot.empty) {
    console.log("No users found in Firestore.");
    return;
  }

  const newHash = hashPassword(NEW_PASSWORD);
  const batch = firestore.batch();

  for (const doc of snapshot.docs) {
    const data = doc.data();
    batch.update(doc.ref, { passwordHash: newHash });
    console.log(`Queued: ${data.email || doc.id} (${data.role || "unknown"})`);
  }

  await batch.commit();
  console.log(`\nDone. Reset ${snapshot.size} account(s) to password: ${NEW_PASSWORD}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
