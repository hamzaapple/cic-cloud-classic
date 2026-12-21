// // @vitest-environment node
// import { describe, it, expect } from "vitest";
// import {
//   buildVapidAuthHeader,
//   encryptWebPushPayload,
//   matchesPushTarget,
//   normalizePushDept,
// } from "../web-push-worker";
//
// function toBase64Url(bytes: Uint8Array): string {
//   let binary = "";
//   for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
//   return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
// }
//
// function fromBase64Url(str: string): Uint8Array {
//   const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
//   const binary = atob(padded);
//   const out = new Uint8Array(binary.length);
//   for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
//   return out;
// }
//
// async function hmacSha256(keyBytes: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
//   const key = await crypto.subtle.importKey(
//     "raw",
//     keyBytes.buffer.slice(keyBytes.byteOffset, keyBytes.byteOffset + keyBytes.byteLength) as ArrayBuffer,
//     { name: "HMAC", hash: "SHA-256" },
//     false,
//     ["sign"]
//   );
//   return new Uint8Array(
//     await crypto.subtle.sign(
//       "HMAC",
//       key,
//       data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer
//     )
//   );
// }
//
// describe("Cloudflare Worker Web Push (RFC 8291 + RFC 8292)", () => {
//   it("generates a cryptographically valid ES256 VAPID Authorization header", async () => {
//     const keyPair = (await crypto.subtle.generateKey(
//       { name: "ECDSA", namedCurve: "P-256" },
//       true,
//       ["sign", "verify"]
//     )) as CryptoKeyPair;
//
//     const rawPub = new Uint8Array(await crypto.subtle.exportKey("raw", keyPair.publicKey));
//     const jwkPriv = await crypto.subtle.exportKey("jwk", keyPair.privateKey);
//     const pubB64 = toBase64Url(rawPub);
//     const privB64 = jwkPriv.d!;
//
//     const header = await buildVapidAuthHeader(
//       "https://fcm.googleapis.com/fcm/send/test-token-123",
//       pubB64,
//       privB64,
//       "mailto:admin@cic-cloud.com"
//     );
//
//     expect(header.startsWith("vapid t=")).toBe(true);
//     expect(header).toContain(`, k=${pubB64}`);
//
//     const jwt = header.slice("vapid t=".length, header.indexOf(", k="));
//     const [h, p, s] = jwt.split(".");
//     const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(p)));
//     expect(payload.aud).toBe("https://fcm.googleapis.com");
//     expect(payload.sub).toBe("mailto:admin@cic-cloud.com");
//
//     const sigBytes = fromBase64Url(s);
//     expect(sigBytes.length).toBe(64);
//     const ok = await crypto.subtle.verify(
//       { name: "ECDSA", hash: "SHA-256" },
//       keyPair.publicKey,
//       sigBytes.buffer.slice(sigBytes.byteOffset, sigBytes.byteOffset + sigBytes.byteLength) as ArrayBuffer,
//       new TextEncoder().encode(`${h}.${p}`)
//     );
//     expect(ok).toBe(true);
//   });
//
//   it("encrypts payload using RFC 8291 aes128gcm that decrypts cleanly on the subscriber side", async () => {
//     // Subscriber ECDH keypair + 16-byte auth secret
//     const uaKeyPair = (await crypto.subtle.generateKey(
//       { name: "ECDH", namedCurve: "P-256" },
//       true,
//       ["deriveBits"]
//     )) as CryptoKeyPair;
//     const uaPubRaw = new Uint8Array(await crypto.subtle.exportKey("raw", uaKeyPair.publicKey));
//     const authSecret = crypto.getRandomValues(new Uint8Array(16));
//
//     const original = JSON.stringify({
//       title: "إشعار تجريبي CIC",
//       message: "تم رفع محاضرة OOP الجديدة",
//       link: "/learn/csharp",
//     });
//
//     const encrypted = await encryptWebPushPayload(original, toBase64Url(uaPubRaw), toBase64Url(authSecret));
//
//     // Parse RFC 8188 header: salt(16) || rs(4) || idlen(1) || asPub(65) || ciphertext
//     const salt = encrypted.slice(0, 16);
//     const rs = new DataView(encrypted.buffer, encrypted.byteOffset + 16, 4).getUint32(0, false);
//     const idLen = encrypted[20];
//     expect(rs).toBe(4096);
//     expect(idLen).toBe(65);
//
//     const asPubRaw = encrypted.slice(21, 21 + idLen);
//     const ciphertext = encrypted.slice(21 + idLen);
//
//     // Subscriber-side RFC 8291 decryption
//     const asPubKey = await crypto.subtle.importKey(
//       "raw",
//       asPubRaw.buffer.slice(asPubRaw.byteOffset, asPubRaw.byteOffset + asPubRaw.byteLength) as ArrayBuffer,
//       { name: "ECDH", namedCurve: "P-256" },
//       false,
//       []
//     );
//     const ecdhSecret = new Uint8Array(
//       await crypto.subtle.deriveBits({ name: "ECDH", public: asPubKey }, uaKeyPair.privateKey, 256)
//     );
//
//     const enc = new TextEncoder();
//     const prkKey = await hmacSha256(authSecret, ecdhSecret);
//     const keyInfo = new Uint8Array(14 + 65 + 65 + 1);
//     keyInfo.set(enc.encode("WebPush: info\0"), 0);
//     keyInfo.set(uaPubRaw, 14);
//     keyInfo.set(asPubRaw, 79);
//     keyInfo[144] = 0x01;
//     const ikm = await hmacSha256(prkKey, keyInfo);
//
//     const prk = await hmacSha256(salt, ikm);
//     const cekInfo = new Uint8Array([...enc.encode("Content-Encoding: aes128gcm\0"), 0x01]);
//     const cek = (await hmacSha256(prk, cekInfo)).slice(0, 16);
//     const nonceInfo = new Uint8Array([...enc.encode("Content-Encoding: nonce\0"), 0x01]);
//     const nonce = (await hmacSha256(prk, nonceInfo)).slice(0, 12);
//
//     const aesKey = await crypto.subtle.importKey("raw", cek, { name: "AES-GCM" }, false, ["decrypt"]);
//     const decrypted = new Uint8Array(
//       await crypto.subtle.decrypt(
//         { name: "AES-GCM", iv: nonce, tagLength: 128 },
//         aesKey,
//         ciphertext.buffer.slice(ciphertext.byteOffset, ciphertext.byteOffset + ciphertext.byteLength) as ArrayBuffer
//       )
//     );
//
//     // Last byte must be delimiter 0x02
//     expect(decrypted[decrypted.length - 1]).toBe(0x02);
//     const decoded = new TextDecoder().decode(decrypted.slice(0, -1));
//     expect(decoded).toBe(original);
//   });
//
//   it("enforces department, bachelor segregation, and academic year targeting", () => {
//     expect(normalizePushDept("علوم الحاسب")).toBe("cs");
//     expect(normalizePushDept("AI, Cyber")).toBe("ai_cyber");
//     expect(normalizePushDept("بكالوريا")).toBe("bachelor");
//
//     // Bachelor is strictly isolated from general broadcasts
//     expect(matchesPushTarget({ department: "bachelor", academic_year: "2b" }, "all", null)).toBe(false);
//     expect(matchesPushTarget({ department: "bachelor", academic_year: "2b" }, "bachelor", "2b")).toBe(true);
//     expect(matchesPushTarget({ department: "cs", academic_year: "2" }, "bachelor", "2b")).toBe(false);
//
//     // CS year 2 targeted broadcast
//     expect(matchesPushTarget({ department: "cs", academic_year: "2" }, "cs", "2")).toBe(true);
//     expect(matchesPushTarget({ department: "ai_cyber", academic_year: "2" }, "cs", "2")).toBe(false);
//     expect(matchesPushTarget({ department: "cs", academic_year: "1" }, "cs", "2")).toBe(false);
//     expect(matchesPushTarget({ department: "cs", academic_year: "2" }, "all", null)).toBe(true);
//   });
// });
//