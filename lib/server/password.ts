const encoder = new TextEncoder();
const iterations = 100000;

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex: string) {
  const bytes = new Uint8Array(hex.length / 2);

  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }

  return bytes;
}

function createSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

async function derive(password: string, salt: string, rounds: number) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: hexToBytes(salt),
      iterations: rounds,
    },
    key,
    256,
  );

  return bytesToHex(new Uint8Array(bits));
}

function timingSafeEqual(left: string, right: string) {
  if (left.length !== right.length) {
    return false;
  }

  let diff = 0;

  for (let index = 0; index < left.length; index += 1) {
    diff |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }

  return diff === 0;
}

export async function hashPassword(password: string) {
  const salt = createSalt();
  const hash = await derive(password, salt, iterations);

  return `pbkdf2-sha256$${iterations}$${salt}$${hash}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [algorithm, rawIterations, salt, expectedHash] = storedHash.split("$");

  if (algorithm !== "pbkdf2-sha256" || !rawIterations || !salt || !expectedHash) {
    return false;
  }

  const actualHash = await derive(password, salt, Number(rawIterations));
  return timingSafeEqual(actualHash, expectedHash);
}

