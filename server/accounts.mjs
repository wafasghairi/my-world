/**
 * Google sign-in and saved worlds. Google confirms who is playing; we keep only a scrambled form of the
 * account number. The email address, full name and photo in Google's reply are never stored or logged.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { BadRequest } from './teacher.mjs';

const DAYS = 60;
export function createAccounts({ clientId, dir, keys }) {
  const worlds = join(dir, 'worlds'), secretFile = join(dir, 'secret');
  let secret = null;
  if (clientId) {
    mkdirSync(worlds, { recursive: true });
    if (!existsSync(secretFile)) writeFileSync(secretFile, randomBytes(32), { mode: 0o600 });
    secret = readFileSync(secretFile);
    keys ??= createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
  }
  const sign = (v) => createHmac('sha256', secret).update(v).digest('hex');
  const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
  const file = (uid) => join(worlds, `${uid}.json`);
  const read = async (uid) => {
    try { return JSON.parse(await readFile(file(uid), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return { rev: 0, profile: null }; throw e; }
  };
  /** One write at a time for each child, so two devices cannot tear the file. */
  const turn = new Map();

  return {
    clientId,
    /** Returns our own id for the account, or null when Google's signature, audience or date is not right. */
    async verify(credential) {
      if (!clientId || typeof credential !== 'string') return null;
      try {
        const { payload } = await jwtVerify(credential, keys, { issuer: ['https://accounts.google.com', 'accounts.google.com'], audience: clientId, algorithms: ['RS256'] });
        return payload.sub ? createHash('sha256').update(`my-world:${payload.sub}`).digest('hex').slice(0, 40) : null;
      } catch (e) {
        if (e?.code?.startsWith('ERR_J')) return null;
        throw e;
      }
    },
    cookie(uid, https) {
      const until = Date.now() + DAYS * 864e5, v = `${uid}.${until}`;
      return `mw=${uid ? `${v}.${sign(v)}` : ''}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${uid ? DAYS * 86400 : 0}${https ? '; Secure' : ''}`;
    },
    who(req) {
      if (!secret) return null;
      const m = /(?:^|; )mw=([0-9a-f]{40})\.(\d+)\.([0-9a-f]{64})/.exec(req.headers.cookie ?? '');
      return m && same(m[3], sign(`${m[1]}.${m[2]}`)) && Number(m[2]) > Date.now() ? m[1] : null;
    },
    read,
    /** `rev` must be the version this device last saw; otherwise the newer copy is sent back to be merged. */
    write(uid, b) {
      if (!Number.isInteger(b?.rev) || (b.profile !== null && (typeof b.profile !== 'object' || typeof b.profile.id !== 'string'))) throw new BadRequest('rev and profile expected');
      const job = (turn.get(uid) ?? Promise.resolve()).catch(() => {}).then(async () => {
        const now = await read(uid);
        if (now.rev !== b.rev) return { conflict: true, ...now };
        const rev = now.rev + 1, tmp = `${file(uid)}.tmp`;
        await writeFile(tmp, JSON.stringify({ rev, profile: b.profile }), { mode: 0o600 });
        await rename(tmp, file(uid));
        return { rev };
      });
      turn.set(uid, job);
      job.finally(() => { if (turn.get(uid) === job) turn.delete(uid); }).catch(() => {});
      return job;
    },
  };
}
