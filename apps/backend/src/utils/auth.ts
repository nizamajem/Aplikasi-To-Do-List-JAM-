import { pbkdf2Sync, randomBytes } from "crypto";
import type { HeadersMap } from "../types/http";
import { unauthorized } from "./http";

const ITERATIONS = 100_000;
const KEY_LENGTH = 32;
const DIGEST = "sha256";

const encoder = new TextEncoder();

const base64url = (input: Uint8Array) =>
  Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return secret;
};

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("base64");
  const hash = pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, DIGEST).toString("base64");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const testHash = pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, DIGEST).toString("base64");
  return hash === testHash;
}

export async function signJwt(payload: Record<string, unknown>, expiresInSeconds = 60 * 60 * 24 * 7) {
  const header = { alg: "HS256", typ: "JWT" };
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const tokenPayload = { ...payload, exp };

  const headerEncoded = base64url(encoder.encode(JSON.stringify(header)));
  const payloadEncoded = base64url(encoder.encode(JSON.stringify(tokenPayload)));
  const data = `${headerEncoded}.${payloadEncoded}`;

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getJwtSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  const signatureEncoded = base64url(new Uint8Array(signature));

  return `${data}.${signatureEncoded}`;
}

type VerifyResult =
  | { valid: true; payload: Record<string, unknown> }
  | { valid: false; reason: string };

export async function verifyJwt(token: string): Promise<VerifyResult> {
  try {
    const [rawHeader, rawPayload, rawSig] = token.split(".");
    if (!rawHeader || !rawPayload || !rawSig) return { valid: false, reason: "Malformed token" };

    const data = `${rawHeader}.${rawPayload}`;
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(getJwtSecret()),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const verified = await crypto.subtle.verify(
      "HMAC",
      key,
      Buffer.from(rawSig.replace(/-/g, "+").replace(/_/g, "/"), "base64"),
      encoder.encode(data)
    );
    if (!verified) return { valid: false, reason: "Invalid signature" };

    const normalizedPayload = rawPayload.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(
      Buffer.from(normalizedPayload, "base64").toString("utf8")
    ) as Record<string, unknown>;
    const exp = typeof payload.exp === "number" ? payload.exp : 0;
    if (exp && exp < Math.floor(Date.now() / 1000)) {
      return { valid: false, reason: "Token expired" };
    }
    return { valid: true, payload };
  } catch (error) {
    console.error("JWT verification error", error);
    return { valid: false, reason: "Invalid token" };
  }
}

export async function requireAuth(req: Request, headers?: HeadersMap) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { authorized: false as const, response: unauthorized(headers) };
  }
  const token = authHeader.slice("Bearer ".length);
  const verification = await verifyJwt(token);
  if (!verification.valid) {
    return { authorized: false as const, response: unauthorized(headers) };
  }
  const sub = verification.payload.sub;
  const userId = typeof sub === "number" ? sub : Number(sub);
  if (!userId || Number.isNaN(userId)) {
    return { authorized: false as const, response: unauthorized(headers) };
  }
  return {
    authorized: true as const,
    userId,
    tokenPayload: verification.payload,
  };
}
