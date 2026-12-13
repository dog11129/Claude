// Verbindungsserver (cloud/worker.js, Room): eine schon geschlossene Verbindung, die Cloudflare noch in getWebSockets()
// mitliefert (z. B. ein Handy im Funkloch, das sich mit derselben Kennung neu verbunden hat), darf die anderen nicht blockieren.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.__cf = { DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }, Response };
globalThis.WebSocketRequestResponsePair = class { constructor(a, b) { this.request = a; this.response = b; } };
const src = readFileSync(new URL('../cloud/worker.js', import.meta.url), 'utf8').replace("import { DurableObject } from 'cloudflare:workers';", 'const { DurableObject } = globalThis.__cf;');
const { Room } = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));

const sock = (att, tags, dead = false) => ({ att, tags, dead, got: [], send(m) { if (this.dead) throw new TypeError("Can't call WebSocket send() after close()."); this.got.push(m); }, close() { this.dead = true; }, deserializeAttachment() { return this.att; } });
const room = list => new Room({ setWebSocketAutoResponse() {}, getWebSockets: tag => list.filter(s => !tag || s.tags.includes(tag)) }, {});

test('Gastgeber ➜ Gast: die tote alte Verbindung wird übersprungen, die neue bekommt die Begrüßung', () => {
  const host = sock({ role: 'host', s: 'geheim1' }, ['host']), old = sock({ role: 'guest', id: 'gast1' }, ['guest', 'g:gast1'], true), neu = sock({ role: 'guest', id: 'gast1' }, ['guest', 'g:gast1']);
  const R = room([host, old, neu]);
  assert.doesNotThrow(() => R.webSocketMessage(host, JSON.stringify({ to: 'gast1', d: { t: 'welcome' } })));
  assert.deepEqual(neu.got, ['{"t":"welcome"}']);
  assert.doesNotThrow(() => R.webSocketMessage(host, JSON.stringify({ d: { t: 'p' } })));
  assert.deepEqual(neu.got.at(-1), '{"t":"p"}');
});

test('Gast ➜ Gastgeber: ein toter Gastgeber stört den lebenden nicht; Abschied ohne Absturz', () => {
  const dead = sock({ role: 'host', s: 'a' }, ['host'], true), host = sock({ role: 'host', s: 'a' }, ['host']), g = sock({ role: 'guest', id: 'gast1' }, ['guest', 'g:gast1']);
  const R = room([dead, host, g]);
  assert.doesNotThrow(() => R.webSocketMessage(g, '{"t":"hi"}'));
  assert.deepEqual(host.got, ['{"f":"gast1","d":{"t":"hi"}}']);
  assert.doesNotThrow(() => R.webSocketClose(g));
});
