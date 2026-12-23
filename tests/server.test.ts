import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generateKeyPair, SignJWT } from 'jose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createAccounts } from '../server/accounts.mjs';
import { isDeleted, newest } from '../src/state/account';

const dir = mkdtempSync(join(tmpdir(), 'my-world-'));
let a: any, good: CryptoKey, other: CryptoKey;
const token = (o: { key?: CryptoKey; aud?: string; iss?: string; exp?: string } = {}) => new SignJWT({ email: 'child@example.com', name: 'Full Name' })
  .setProtectedHeader({ alg: 'RS256' }).setSubject('1234567890').setIssuedAt().setIssuer(o.iss ?? 'https://accounts.google.com').setAudience(o.aud ?? 'our-app').setExpirationTime(o.exp ?? '1h').sign(o.key ?? good);
beforeAll(async () => {
  const k = await generateKeyPair('RS256'); good = k.privateKey; other = (await generateKeyPair('RS256')).privateKey;
  a = createAccounts({ clientId: 'our-app', dir, keys: k.publicKey });
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe('Google sign-in', () => {
  it('accepts a real token and refuses forged, expired or foreign ones', async () => {
    expect(await a.verify(await token())).toMatch(/^[0-9a-f]{40}$/);
    for (const o of [{ key: other }, { aud: 'another-app' }, { iss: 'https://evil.example' }, { exp: '-1h' }]) expect(await a.verify(await token(o))).toBeNull();
    for (const t of ['', 'x.y.z', null, {}]) expect(await a.verify(t)).toBeNull();
  });
  it('remembers the child with a cookie that cannot be changed', async () => {
    const uid = await a.verify(await token()), c = a.cookie(uid, true).split(';')[0];
    expect(a.who({ headers: { cookie: c } })).toBe(uid);
    expect(a.who({ headers: { cookie: c.replace(uid, 'a'.repeat(40)) } })).toBeNull();
    expect(a.who({ headers: {} })).toBeNull();
    expect(a.cookie(uid, true)).toMatch(/HttpOnly.*Secure/);
  });
  it('saves a world without the email or full name, and notices a newer copy', async () => {
    const uid = await a.verify(await token());
    expect(await a.read(uid)).toEqual({ rev: 0, profile: null });
    expect(await a.write(uid, { rev: 0, profile: { id: 'p1', points: 5 } })).toEqual({ rev: 1 });
    expect(await a.write(uid, { rev: 0, profile: { id: 'p1', points: 3 } })).toMatchObject({ conflict: true, rev: 1, profile: { points: 5 } });
    const kept = readdirSync(join(dir, 'worlds')).map((f) => f + readFileSync(join(dir, 'worlds', f), 'utf8')).join();
    expect(kept).not.toMatch(/example|Full Name|1234567890/);
  });
  it('knows a deleted world from one that was never made', () => {
    expect(isDeleted({ rev: 3, profile: null })).toBe(true); expect(isDeleted({ rev: 0, profile: null })).toBe(false);
  });
  it('keeps the copy that has played further', () => {
    const p = (points: number) => ({ points }) as never;
    expect(newest(p(5), p(9))).toEqual({ points: 9 }); expect(newest(p(9), p(5))).toEqual({ points: 9 }); expect(newest(null, p(1))).toEqual({ points: 1 });
  });
});
