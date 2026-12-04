import { createHmac, timingSafeEqual } from "node:crypto";
/** One sub-key per purpose, derived from the form secret. The secret itself
    then never signs or keys two different kinds of message, so a value made
    for one purpose cannot be replayed as another. */
export function purposeKey(secret: string, purpose: string): Buffer {
  return createHmac("sha256", secret)
    .update(`motchi/contact/${purpose}/v1`)
    .digest();
}
export function signToken(
  secret: string,
  timestamp: number,
  nonce: string,
): string {
  const payload = `${timestamp}.${nonce}`;
  return `${payload}.${createHmac("sha256", purposeKey(secret, "form-token")).update(payload).digest("hex")}`;
}
export function verifyToken(
  secret: string,
  token: string,
  now = Date.now(),
): boolean {
  if (!/^\d{13}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(token)) return false;
  const [time, nonce] = token.split(".");
  const age = now - Number(time);
  if (age < 2000 || age > 3_600_000) return false;
  const expected = signToken(secret, Number(time), nonce);
  return timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}
