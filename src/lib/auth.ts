export const SESSION_COOKIE_NAME = "nico_taina_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

export type AuthUsername = "nicoprum" | "taina";

export type AuthUser = {
  username: AuthUsername;
  displayName: string;
};

export type SessionPayload = AuthUser & {
  exp: number;
};

const USERS: Record<AuthUsername, { displayName: string; envKey: string }> = {
  nicoprum: { displayName: "Nico", envKey: "AUTH_PASSWORD_NICOPRUM" },
  taina: { displayName: "Taina", envKey: "AUTH_PASSWORD_TAINA" },
};

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function isAllowedUsername(value: string): value is AuthUsername {
  return value === "nicoprum" || value === "taina";
}

function getAuthSecret(): string | null {
  const secret = process.env.AUTH_SECRET?.trim();
  return secret ? secret : null;
}

function getUserPassword(username: AuthUsername): string | null {
  const envKey = USERS[username].envKey;
  const value = process.env[envKey];
  return value && value.length > 0 ? value : null;
}

export function isAuthConfigured(): boolean {
  return Boolean(
    getAuthSecret() &&
      getUserPassword("nicoprum") &&
      getUserPassword("taina")
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array<ArrayBuffer> | null {
  try {
    const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const binary = atob(padded);
    const buffer = new ArrayBuffer(binary.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function authenticateCredentials(
  username: string,
  password: string
): Promise<AuthUser | null> {
  const secret = getAuthSecret();
  if (!secret) return null;

  const normalized = username.trim().toLowerCase();
  if (!isAllowedUsername(normalized)) return null;

  const expectedPassword = getUserPassword(normalized);
  if (!expectedPassword || typeof password !== "string" || password.length === 0) {
    return null;
  }

  const key = await importHmacKey(secret);
  const expectedMac = await crypto.subtle.sign(
    "HMAC",
    key,
    textEncoder.encode(expectedPassword)
  );
  const matches = await crypto.subtle.verify(
    "HMAC",
    key,
    expectedMac,
    textEncoder.encode(password)
  );

  if (!matches) return null;

  return {
    username: normalized,
    displayName: USERS[normalized].displayName,
  };
}

export async function createSessionToken(user: AuthUser): Promise<string> {
  const secret = getAuthSecret();
  if (!secret) {
    throw new Error("AUTH_SECRET is not configured.");
  }

  const payload: SessionPayload = {
    username: user.username,
    displayName: user.displayName,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };

  const payloadEncoded = toBase64Url(textEncoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    textEncoder.encode(payloadEncoded)
  );
  const signatureEncoded = toBase64Url(new Uint8Array(signature));

  return `${payloadEncoded}.${signatureEncoded}`;
}

export async function verifySessionToken(
  token: string | undefined
): Promise<SessionPayload | null> {
  if (!token) return null;
  const secret = getAuthSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadEncoded, signatureEncoded] = parts;
  const signatureBytes = fromBase64Url(signatureEncoded);
  if (!signatureBytes) return null;

  const key = await importHmacKey(secret);
  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    signatureBytes,
    textEncoder.encode(payloadEncoded)
  );
  if (!valid) return null;

  const payloadBytes = fromBase64Url(payloadEncoded);
  if (!payloadBytes) return null;

  try {
    const parsed = JSON.parse(textDecoder.decode(payloadBytes)) as Partial<SessionPayload>;
    if (
      !parsed ||
      typeof parsed.username !== "string" ||
      !isAllowedUsername(parsed.username) ||
      typeof parsed.displayName !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }

    return {
      username: parsed.username,
      displayName: USERS[parsed.username].displayName,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}
