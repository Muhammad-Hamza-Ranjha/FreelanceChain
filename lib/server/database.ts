import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import type { Database } from "@/lib/server/types";

const collectionNames = [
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
] as const;

type CollectionName = (typeof collectionNames)[number];

type GlobalWithDb = typeof globalThis & {
  __freelancechainMemoryDb?: Database;
  __freelancechainFirestore?: Firestore;
};

const globalWithDb = globalThis as GlobalWithDb;

function emptyDatabase(): Database {
  return {
    users: [],
    gigs: [],
    contracts: [],
    milestones: [],
    transactions: [],
    messages: [],
    reviews: [],
    fraudAlerts: [],
    notifications: [],
    proposals: [],
  };
}

export function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export function createTxHash() {
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  return `0x${Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")}`;
}

function shouldUseMemoryDb() {
  return process.env.FIREBASE_USE_MEMORY_DB === "1";
}

function normalizePrivateKey(privateKey: string) {
  return privateKey.replace(/\\n/g, "\n");
}

function getServiceAccountFromBase64() {
  const encoded = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64?.trim();

  if (!encoded) {
    return null;
  }

  return JSON.parse(Buffer.from(encoded, "base64").toString("utf8")) as {
    project_id: string;
    client_email: string;
    private_key: string;
  };
}

function getFirebaseDb() {
  if (shouldUseMemoryDb()) {
    return null;
  }

  if (globalWithDb.__freelancechainFirestore) {
    return globalWithDb.__freelancechainFirestore;
  }

  if (!getApps().length) {
    const serviceAccount = getServiceAccountFromBase64();
    const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();

    if (serviceAccount) {
      initializeApp({
        credential: cert({
          projectId: serviceAccount.project_id,
          clientEmail: serviceAccount.client_email,
          privateKey: normalizePrivateKey(serviceAccount.private_key),
        }),
      });
    } else if (projectId && clientEmail && privateKey) {
      initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey: normalizePrivateKey(privateKey),
        }),
      });
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      initializeApp({
        credential: applicationDefault(),
        projectId,
      });
    } else {
      const missing = [
        !projectId ? "FIREBASE_PROJECT_ID" : "",
        !clientEmail ? "FIREBASE_CLIENT_EMAIL" : "",
        !privateKey ? "FIREBASE_PRIVATE_KEY" : "",
      ].filter(Boolean);

      throw new Error(
        `Firebase Firestore is not configured. Missing ${missing.join(", ")} in .env.local.`,
      );
    }
  }

  globalWithDb.__freelancechainFirestore = getFirestore();
  return globalWithDb.__freelancechainFirestore;
}

async function readFirestoreDb(firestore: Firestore) {
  const entries = await Promise.all(
    collectionNames.map(async (name) => {
      const snapshot = await firestore.collection(name).get();
      return [name, snapshot.docs.map((doc) => doc.data())] as const;
    }),
  );

  return {
    ...emptyDatabase(),
    ...(Object.fromEntries(entries) as Record<CollectionName, unknown[]>),
  } as Database;
}

async function writeFirestoreDb(firestore: Firestore, db: Database) {
  await Promise.all(
    collectionNames.map(async (name) => {
      const collection = firestore.collection(name);
      const existingDocs = await collection.listDocuments();

      await Promise.all(existingDocs.map((doc) => doc.delete()));
      await Promise.all(
        db[name].map((item) =>
          collection.doc(item.id).set({
            ...item,
            id: item.id,
          }),
        ),
      );
    }),
  );
}

export async function getDb() {
  const firestore = getFirebaseDb();

  if (firestore) {
    return readFirestoreDb(firestore);
  }

  if (!globalWithDb.__freelancechainMemoryDb) {
    globalWithDb.__freelancechainMemoryDb = emptyDatabase();
  }

  return globalWithDb.__freelancechainMemoryDb;
}

export async function saveDb(db: Database) {
  const firestore = getFirebaseDb();

  if (firestore) {
    await writeFirestoreDb(firestore, db);
    return;
  }

  globalWithDb.__freelancechainMemoryDb = db;
}
