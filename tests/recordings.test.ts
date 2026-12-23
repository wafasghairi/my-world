import { describe, expect, it } from 'vitest';
import { recordingId, splitScripts, toPieces, withoutNames } from '../src/teacher/pieces';
import { readCredential } from '../src/state/account';

describe('recorded voice', () => {
  it('leaves a name out without breaking the sentence', () => {
    expect(withoutNames('Good morning, Lina! Are you ready?', ['Lina'])).toBe('Good morning! Are you ready?');
    expect(withoutNames('Zed, that is me!', ['Lina', 'Zed'])).toBe('that is me!');
    expect(withoutNames('هذا العالم كله يحمل اسمك يا عزيز!', ['عزيز'])).toBe('هذا العالم كله يحمل اسمك!');
    expect(withoutNames('Annabel sings.', ['Ann'])).toBe('Annabel sings.');
  });
  it('gives the same sentence the same file, whatever its capitals or spaces', () => {
    const id = (t: string) => recordingId({ t, lang: 'en' });
    expect(id('It means:  Very Big.')).toBe(id('it means: very big'));
    expect(id('Ready?')).not.toBe(id('Ready'));
    expect(recordingId({ t: 'secret', lang: 'en' })).not.toBe(recordingId({ t: 'secret', lang: 'fr' }));
  });
  it('pauses at a colon, so both halves can be reused', () => {
    expect(toPieces(splitScripts('That one means: very big.')).map((p) => p.t)).toEqual(['That one means:', 'very big.']);
  });
});
describe('Google sign-in without a server', () => {
  const token = (o: object) => `h.${btoa(JSON.stringify({ aud: 'app', iss: 'https://accounts.google.com', exp: 2000, sub: '42', ...o }))}.s`;
  it('accepts only a fresh answer meant for this app and keeps no readable number', async () => {
    const me = await readCredential(token({}), 'app', 1_000_000);
    expect(me).toMatch(/^[0-9a-f]{40}$/);
    for (const bad of [{ aud: 'other' }, { iss: 'https://evil.example' }, { exp: 1 }, { sub: '' }]) expect(await readCredential(token(bad), 'app', 1_000_000)).toBeNull();
    expect(await readCredential('nonsense', 'app')).toBeNull();
  });
});
