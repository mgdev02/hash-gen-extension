import { createHash, randomBytes, randomUUID } from "crypto";

const NANOID_ALPHABET =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-";
const API_KEY_ALPHABET =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

function randomHex(byteLength: number): string {
  return randomBytes(byteLength).toString("hex");
}

function digestHex(algorithm: "md5" | "sha1" | "sha256" | "sha512"): string {
  const data = randomBytes(32);
  return createHash(algorithm).update(data).digest("hex");
}

function randomFromAlphabet(alphabet: string, length: number): string {
  const bytes = randomBytes(length);
  let result = "";
  for (let i = 0; i < length; i++) {
    result += alphabet[bytes[i]! % alphabet.length];
  }
  return result;
}

/** UUID v7 (time-ordered), RFC 9562 */
export function uuidV7(): string {
  const buf = randomBytes(16);
  const now = BigInt(Date.now());

  buf[0] = Number((now >> 40n) & 0xffn);
  buf[1] = Number((now >> 32n) & 0xffn);
  buf[2] = Number((now >> 24n) & 0xffn);
  buf[3] = Number((now >> 16n) & 0xffn);
  buf[4] = Number((now >> 8n) & 0xffn);
  buf[5] = Number(now & 0xffn);

  buf[6] = (buf[6]! & 0x0f) | 0x70;
  buf[8] = (buf[8]! & 0x3f) | 0x80;

  const hex = buf.toString("hex");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join("-");
}

export type HashModeId =
  | "uuidV4"
  | "uuidV7"
  | "md5"
  | "sha1"
  | "sha256"
  | "sha512"
  | "hex16"
  | "hex32"
  | "base64"
  | "nanoid"
  | "apiKey";

export interface HashMode {
  id: HashModeId;
  label: string;
  description: string;
  generate: () => string;
}

export const HASH_MODES: HashMode[] = [
  {
    id: "uuidV4",
    label: "UUID v4",
    description: "Identificador único estándar (RFC 4122)",
    generate: () => randomUUID(),
  },
  {
    id: "uuidV7",
    label: "UUID v7",
    description: "UUID ordenable por tiempo (RFC 9562)",
    generate: uuidV7,
  },
  {
    id: "md5",
    label: "MD5",
    description: "Hash MD5 de bytes aleatorios (32 hex)",
    generate: () => digestHex("md5"),
  },
  {
    id: "sha1",
    label: "SHA-1",
    description: "Hash SHA-1 de bytes aleatorios (40 hex)",
    generate: () => digestHex("sha1"),
  },
  {
    id: "sha256",
    label: "SHA-256",
    description: "Hash SHA-256 de bytes aleatorios (64 hex)",
    generate: () => digestHex("sha256"),
  },
  {
    id: "sha512",
    label: "SHA-512",
    description: "Hash SHA-512 de bytes aleatorios (128 hex)",
    generate: () => digestHex("sha512"),
  },
  {
    id: "hex16",
    label: "Hex 16 bytes",
    description: "32 caracteres hex (sesiones, nonces cortos)",
    generate: () => randomHex(16),
  },
  {
    id: "hex32",
    label: "Hex 32 bytes",
    description: "64 caracteres hex (secrets, claves largas)",
    generate: () => randomHex(32),
  },
  {
    id: "base64",
    label: "Base64 URL-safe",
    description: "32 bytes en base64url (~43 caracteres)",
    generate: () =>
      randomBytes(32)
        .toString("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, ""),
  },
  {
    id: "nanoid",
    label: "Nano ID",
    description: "21 caracteres URL-safe (estilo nanoid)",
    generate: () => randomFromAlphabet(NANOID_ALPHABET, 21),
  },
  {
    id: "apiKey",
    label: "API key",
    description: "32 caracteres alfanuméricos (tokens de API)",
    generate: () => randomFromAlphabet(API_KEY_ALPHABET, 32),
  },
];

export function getModeById(id: HashModeId): HashMode | undefined {
  return HASH_MODES.find((m) => m.id === id);
}
