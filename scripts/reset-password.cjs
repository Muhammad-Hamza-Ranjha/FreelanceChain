/**
 * Reset a user's password in Firestore.
 * Usage: node scripts/reset-password.cjs <email> <new-password>
 *
 * Example:
 *   node scripts/reset-password.cjs abc@email.com newpassword123
 */

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { cert, getApps, initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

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

function normalizePrivateKey(key) {
  return key.replace(/\\n/g, "\n");
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, Buffer.from(salt, "hex"), iterations, 32, "sha256")
    .toString("hex");
  return `pbkdf2-sha256$${iterations}$${salt}$${hash}`;
}

function initFirebase() {
  if (getApps().length) return;
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();
  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("Firebase env vars not set. Check .env.local.");
  }
  initializeApp({ credential: cert({ projectId, clientEmail, privateKey: normalizePrivateKey(privateKey) }) });
}

async function main() {
  loadEnvFile(".env.local");
  loadEnvFile(".env");

  const [email, newPassword] = process.argv.slice(2);

  if (!email || !newPassword) {
    console.error("Usage: node scripts/reset-password.cjs <email> <new-password>");
    process.exitCode = 1;
    return;
  }

  if (newPassword.length < 8) {
    console.error("New password must be at least 8 characters.");
    process.exitCode = 1;
    return;
  }

  initFirebase();
  const db = getFirestore();
  const snapshot = await db.collection("users").where("email", "==", email.toLowerCase().trim()).get();

  if (snapshot.empty) {
    console.error(`No user found with email: ${email}`);
    process.exitCode = 1;
    return;
  }

  const doc = snapshot.docs[0];
  await doc.ref.update({ passwordHash: hashPassword(newPassword) });
  console.log(`Password reset for ${email} (user ID: ${doc.id})`);
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
