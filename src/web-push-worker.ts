// /**
//  * Native Cloudflare Worker Web Push Engine (RFC 8292 VAPID ES256 + RFC 8291 aes128gcm).
//  * Zero external dependencies — pure Web Crypto API compatible with Chrome/FCM, Safari/APNs, Firefox & Edge.
//  */
//
// export interface PushEnv {
//   DB: {
//     prepare(query: string): {
//       bind(...values: unknown[]): {
//         all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean }>;
//         first<T = Record<string, unknown>>(): Promise<T | null>;
//         run(): Promise<{ success: boolean; meta?: Record<string, unknown> }>;
//       };
//       all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean }>;
//       first<T = Record<string, unknown>>(): Promise<T | null>;
//       run(): Promise<{ success: boolean; meta?: Record<string, unknown> }>;
//     };
//   };
//   VAPID_PUBLIC_KEY?: string;
//   VAPID_PRIVATE_KEY?: string;
//   VAPID_SUBJECT?: string;
// }
//
// export interface StoredPushSubscription {
//   id: string;
//   endpoint: string;
//   p256dh: string;
//   auth: string;
//   user_agent?: string | null;
//   department?: string | null;
//   academic_year?: string | null;
//   created_at?: string;
//   updated_at?: string;
// }
//
// export interface WebPushPayload {
//   title: string;
//   message: string;
//   target_audience?: string | null;
//   target_year?: string | null;
//   link?: string | null;
//   icon?: string;
// }
//
// export interface PushDispatchResult {
//   sent: number;
//   failed: number;
//   skipped: number;
//   cleaned: number;
//   total: number;
//   error?: string;
// }
//
// let pushTableReady = false;
//
// export async function ensurePushSubscriptionsTable(env: PushEnv): Promise<void> {
//   if (pushTableReady) return;
//   await env.DB.prepare(
//     `CREATE TABLE IF NOT EXISTS push_subscriptions (
//       id TEXT PRIMARY KEY,
//       endpoint TEXT NOT NULL UNIQUE,
//       p256dh TEXT NOT NULL,
//       auth TEXT NOT NULL,
//       user_agent TEXT,
//       department TEXT NOT NULL DEFAULT 'all',
//       academic_year TEXT NOT NULL DEFAULT '1',
//       created_at TEXT NOT NULL DEFAULT (datetime('now')),
//       updated_at TEXT NOT NULL DEFAULT (datetime('now'))
//     )`
//   ).run();
//   await env.DB.prepare(
//     `CREATE INDEX IF NOT EXISTS idx_push_subs_dept_year ON push_subscriptions (department, academic_year)`
//   ).run();
//   pushTableReady = true;
// }
//
// export function normalizePushDept(d?: string | null): string {
//   if (!d) return "all";
//   const s = String(d).trim().toLowerCase();
//   if (s === "cs" || s.includes("حاسب")) return "cs";
//   if (
//     s === "ai, cyber" ||
//     s === "ai_cyber" ||
//     s === "ai" ||
//     s.includes("cyber") ||
//     s.includes("سيبر") ||
//     s.includes("ذكاء")
//   ) {
//     return "ai_cyber";
//   }
//   if (s === "bachelor" || s.includes("بكالور")) return "bachelor";
//   return s || "all";
// }
//
// function toBase64Url(bytes: Uint8Array): string {
//   let binary = "";
//   for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
//   return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
// }
//
// function fromBase64Url(str: string): Uint8Array {
//   const cleaned = str.trim();
//   const padded = cleaned.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((cleaned.length + 3) % 4);
//   const binary = atob(padded);
//   const out = new Uint8Array(binary.length);
//   for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
//   return out;
// }
//
// function concatBytes(...arrays: Uint8Array[]): Uint8Array {
//   const total = arrays.reduce((sum, a) => sum + a.length, 0);
//   const out = new Uint8Array(total);
//   let offset = 0;
//   for (const a of arrays) {
//     out.set(a, offset);
//     offset += a.length;
//   }
//   return out;
// }
//
// function toArrayBuffer(u8: Uint8Array): ArrayBuffer {
//   const copy = new Uint8Array(u8.byteLength);
//   copy.set(u8);
//   return copy.buffer;
// }
//
// async function hmacSha256(keyBytes: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
//   const key = await crypto.subtle.importKey(
//     "raw",
//     toArrayBuffer(keyBytes),
//     { name: "HMAC", hash: "SHA-256" },
//     false,
//     ["sign"]
//   );
//   const sig = await crypto.subtle.sign("HMAC", key, toArrayBuffer(data));
//   return new Uint8Array(sig);
// }
//
// /**
//  * Generates RFC 8292 VAPID Authorization header (`vapid t=<JWT>, k=<pubKey>`).
//  */
// export async function buildVapidAuthHeader(
//   endpoint: string,
//   vapidPublicKey: string,
//   vapidPrivateKey: string,
//   vapidSubject: string
// ): Promise<string> {
//   const endpointUrl = new URL(endpoint);
//   const audience = `${endpointUrl.protocol}//${endpointUrl.host}`;
//   const subject = vapidSubject.startsWith("mailto:") || vapidSubject.startsWith("https:")
//     ? vapidSubject
//     : `mailto:${vapidSubject}`;
//
//   const pubBytes = fromBase64Url(vapidPublicKey);
//   if (pubBytes.length !== 65 || pubBytes[0] !== 0x04) {
//     throw new Error("Invalid VAPID public key (expected 65-byte uncompressed P-256 point)");
//   }
//
//   const jwk: JsonWebKey = {
//     kty: "EC",
//     crv: "P-256",
//     x: toBase64Url(pubBytes.slice(1, 33)),
//     y: toBase64Url(pubBytes.slice(33, 65)),
//     d: vapidPrivateKey.trim(),
//     ext: true,
//   };
//
//   const privateKey = await crypto.subtle.importKey(
//     "jwk",
//     jwk,
//     { name: "ECDSA", namedCurve: "P-256" },
//     false,
//     ["sign"]
//   );
//
//   const enc = new TextEncoder();
//   const headerB64 = toBase64Url(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
//   const exp = Math.floor(Date.now() / 1000) + 12 * 60 * 60;
//   const payloadB64 = toBase64Url(enc.encode(JSON.stringify({ aud: audience, exp, sub: subject })));
//   const signingInput = `${headerB64}.${payloadB64}`;
//
//   const rawSig = new Uint8Array(
//     await crypto.subtle.sign(
//       { name: "ECDSA", hash: "SHA-256" },
//       privateKey,
//       toArrayBuffer(enc.encode(signingInput))
//     )
//   );
//
//   // Web Crypto outputs IEEE P1363 (64-byte r||s) for P-256; convert DER just in case a runtime returns ASN.1 DER
//   const p1363Sig = rawSig.length === 64 ? rawSig : derToP1363(rawSig);
//   const jwt = `${signingInput}.${toBase64Url(p1363Sig)}`;
//   return `vapid t=${jwt}, k=${vapidPublicKey.trim()}`;
// }
//
// function derToP1363(der: Uint8Array): Uint8Array {
//   if (der.length === 64) return der;
//   if (der[0] !== 0x30) return der;
//   let offset = 2;
//   if (der[1] & 0x80) offset += der[1] & 0x7f;
//   if (der[offset] !== 0x02) throw new Error("Invalid DER signature");
//   const rLen = der[offset + 1];
//   const r = der.slice(offset + 2, offset + 2 + rLen);
//   offset += 2 + rLen;
//   if (der[offset] !== 0x02) throw new Error("Invalid DER signature");
//   const sLen = der[offset + 1];
//   const s = der.slice(offset + 2, offset + 2 + sLen);
//
//   const out = new Uint8Array(64);
//   const rTrim = r.length > 32 ? r.slice(r.length - 32) : r;
//   const sTrim = s.length > 32 ? s.slice(s.length - 32) : s;
//   out.set(rTrim, 32 - rTrim.length);
//   out.set(sTrim, 64 - sTrim.length);
//   return out;
// }
//
// /**
//  * Encrypts a UTF-8 Web Push payload using RFC 8291 (`aes128gcm`) + RFC 8188 header.
//  */
// export async function encryptWebPushPayload(
//   payloadText: string,
//   subscriberP256dh: string,
//   subscriberAuth: string
// ): Promise<Uint8Array> {
//   const uaPublicBytes = fromBase64Url(subscriberP256dh);
//   const authSecret = fromBase64Url(subscriberAuth);
//   if (uaPublicBytes.length !== 65 || uaPublicBytes[0] !== 0x04) {
//     throw new Error("Invalid subscriber p256dh key");
//   }
//   if (authSecret.length !== 16) {
//     throw new Error("Invalid subscriber auth secret");
//   }
//
//   // Generate ephemeral application-server P-256 ECDH keypair
//   const asKeyPair = (await crypto.subtle.generateKey(
//     { name: "ECDH", namedCurve: "P-256" },
//     true,
//     ["deriveBits"]
//   )) as CryptoKeyPair;
//
//   const asPublicBytes = new Uint8Array(await crypto.subtle.exportKey("raw", asKeyPair.publicKey));
//
//   const uaPublicKey = await crypto.subtle.importKey(
//     "raw",
//     toArrayBuffer(uaPublicBytes),
//     { name: "ECDH", namedCurve: "P-256" },
//     false,
//     []
//   );
//
//   // ECDH shared secret (32 bytes)
//   const ecdhSecret = new Uint8Array(
//     await crypto.subtle.deriveBits(
//       { name: "ECDH", public: uaPublicKey },
//       asKeyPair.privateKey,
//       256
//     )
//   );
//
//   const enc = new TextEncoder();
//   const salt = crypto.getRandomValues(new Uint8Array(16));
//
//   // RFC 8291 Section 3.3: Derive IKM from auth_secret + ecdh_secret
//   const prkKey = await hmacSha256(authSecret, ecdhSecret);
//   const keyInfo = concatBytes(
//     enc.encode("WebPush: info\0"),
//     uaPublicBytes,
//     asPublicBytes,
//     new Uint8Array([0x01])
//   );
//   const ikm = await hmacSha256(prkKey, keyInfo);
//
//   // RFC 8188 Section 2.2/2.3: Derive CEK (16 bytes) and NONCE (12 bytes)
//   const prk = await hmacSha256(salt, ikm);
//   const cekInfo = concatBytes(enc.encode("Content-Encoding: aes128gcm\0"), new Uint8Array([0x01]));
//   const cekFull = await hmacSha256(prk, cekInfo);
//   const cek = cekFull.slice(0, 16);
//
//   const nonceInfo = concatBytes(enc.encode("Content-Encoding: nonce\0"), new Uint8Array([0x01]));
//   const nonceFull = await hmacSha256(prk, nonceInfo);
//   const nonce = nonceFull.slice(0, 12);
//
//   // Plaintext + final record delimiter 0x02
//   const plaintext = concatBytes(enc.encode(payloadText), new Uint8Array([0x02]));
//
//   const aesKey = await crypto.subtle.importKey(
//     "raw",
//     toArrayBuffer(cek),
//     { name: "AES-GCM" },
//     false,
//     ["encrypt"]
//   );
//
//   const ciphertext = new Uint8Array(
//     await crypto.subtle.encrypt(
//       { name: "AES-GCM", iv: toArrayBuffer(nonce), tagLength: 128 },
//       aesKey,
//       toArrayBuffer(plaintext)
//     )
//   );
//
//   // RFC 8188 Header: salt (16) || rs (4 BE = 4096) || idlen (1 = 65) || asPublicBytes (65)
//   const rsBytes = new Uint8Array(4);
//   new DataView(rsBytes.buffer).setUint32(0, 4096, false);
//   const idLen = new Uint8Array([asPublicBytes.length]);
//
//   return concatBytes(salt, rsBytes, idLen, asPublicBytes, ciphertext);
// }
//
// /**
//  * Sends a single encrypted Web Push message to one subscription endpoint.
//  */
// export async function sendSingleWebPush(
//   sub: Pick<StoredPushSubscription, "endpoint" | "p256dh" | "auth">,
//   payloadJson: string,
//   vapidPublicKey: string,
//   vapidPrivateKey: string,
//   vapidSubject: string
// ): Promise<{ ok: boolean; status: number; stale: boolean; body?: string }> {
//   const [authHeader, encryptedBody] = await Promise.all([
//     buildVapidAuthHeader(sub.endpoint, vapidPublicKey, vapidPrivateKey, vapidSubject),
//     encryptWebPushPayload(payloadJson, sub.p256dh, sub.auth),
//   ]);
//
//   const res = await fetch(sub.endpoint, {
//     method: "POST",
//     headers: {
//       Authorization: authHeader,
//       "Content-Encoding": "aes128gcm",
//       "Content-Type": "application/octet-stream",
//       TTL: "86400",
//       Urgency: "normal",
//     },
//     body: toArrayBuffer(encryptedBody),
//   });
//
//   if (res.status >= 200 && res.status < 300) {
//     return { ok: true, status: res.status, stale: false };
//   }
//
//   const errBody = await res.text().catch(() => "");
//   const stale = res.status === 404 || res.status === 410 || res.status === 403 || res.status === 400;
//   return { ok: false, status: res.status, stale, body: errBody.slice(0, 200) };
// }
//
// /**
//  * Checks whether a subscriber matches target audience & academic year rules.
//  */
// export function matchesPushTarget(
//   sub: Pick<StoredPushSubscription, "department" | "academic_year">,
//   targetAudience?: string | null,
//   targetYear?: string | null
// ): boolean {
//   const targetDept = normalizePushDept(targetAudience);
//   const subDept = normalizePushDept(sub.department);
//
//   // Strict Bachelor segregation
//   if (targetDept === "bachelor") {
//     if (subDept !== "bachelor") return false;
//   } else {
//     if (subDept === "bachelor") return false;
//     if (targetDept !== "all" && subDept !== targetDept) {
//       return false;
//     }
//   }
//
//   const normTargetYear = targetYear ? String(targetYear).trim() : "all";
//   const normSubYear = sub.academic_year ? String(sub.academic_year).trim() : null;
//   if (normTargetYear && normTargetYear !== "all") {
//     if (!normSubYear || normSubYear !== normTargetYear) {
//       return false;
//     }
//   }
//   return true;
// }
//
// /**
//  * Broadcasts a notification to all matching D1 push subscriptions and auto-cleans stale endpoints.
//  */
// export async function broadcastWebPush(
//   env: PushEnv,
//   input: WebPushPayload
// ): Promise<PushDispatchResult> {
//   const pub = env.VAPID_PUBLIC_KEY?.trim();
//   const priv = env.VAPID_PRIVATE_KEY?.trim();
//   const subj = env.VAPID_SUBJECT?.trim() || "mailto:admin@cic-cloud.com";
//
//   if (!pub || !priv) {
//     return { sent: 0, failed: 0, skipped: 0, cleaned: 0, total: 0, error: "VAPID keys missing" };
//   }
//
//   await ensurePushSubscriptionsTable(env);
//   const { results: subs } = await env.DB.prepare("SELECT * FROM push_subscriptions").all<StoredPushSubscription>();
//
//   if (!subs || subs.length === 0) {
//     return { sent: 0, failed: 0, skipped: 0, cleaned: 0, total: 0 };
//   }
//
//   const payloadJson = JSON.stringify({
//     title: input.title,
//     message: input.message,
//     body: input.message,
//     icon: input.icon || "/logo.png",
//     link: input.link || "/",
//     data: { url: input.link || "/" },
//   });
//
//   let sent = 0;
//   let failed = 0;
//   let skipped = 0;
//   const staleIds: string[] = [];
//
//   // Process in batches of 25 to respect Cloudflare Worker concurrent subrequest limits safely
//   const BATCH_SIZE = 25;
//   for (let i = 0; i < subs.length; i += BATCH_SIZE) {
//     const batch = subs.slice(i, i + BATCH_SIZE);
//     await Promise.allSettled(
//       batch.map(async (sub) => {
//         if (!matchesPushTarget(sub, input.target_audience, input.target_year)) {
//           skipped++;
//           return;
//         }
//         if (!sub.endpoint || !sub.p256dh || !sub.auth) {
//           staleIds.push(sub.id);
//           failed++;
//           return;
//         }
//         try {
//           const r = await sendSingleWebPush(sub, payloadJson, pub, priv, subj);
//           if (r.ok) {
//             sent++;
//           } else {
//             failed++;
//             if (r.stale) staleIds.push(sub.id);
//           }
//         } catch (err) {
//           console.error("[WebPush] Send error:", err);
//           failed++;
//         }
//       })
//     );
//   }
//
//   // Delete stale/expired subscriptions
//   for (const staleId of staleIds) {
//     await env.DB.prepare("DELETE FROM push_subscriptions WHERE id = ?").bind(staleId).run().catch(() => {});
//   }
//
//   return {
//     sent,
//     failed,
//     skipped,
//     cleaned: staleIds.length,
//     total: subs.length,
//   };
// }
//