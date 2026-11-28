// Multiplayer: Der Host ist gleichzeitig der "Server", Freunde verbinden sich mit seinem Code.
// Weg 1: eigener Verbindungsserver (Cloudflare, siehe cloud.js) – Weg 2 (Rückfall & für ältere Versionen): WebRTC über PeerJS.
/* global Peer */
import { relayHost, relayJoin, RELAY_ON } from './cloud.js';
const PREFIX = 'kuschelinsel-v1-';
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode = () => Array.from({ length: 5 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
export const cleanCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

function opts() {
  const p = new URLSearchParams(location.search).get('peer'); // nur für lokale Tests: ?peer=localhost:9000
  if (!p) return { debug: 1 };
  const [host, port] = p.split(':');
  return { host, port: +port, path: '/', secure: false, debug: 1, config: { iceServers: [] } };
}

function peerHost(code, h) {
  return new Promise((resolve, reject) => {
    const peer = new Peer(PREFIX + code, opts());
    const conns = new Map();
    let opened = false;
    const api = {
      code,
      send(id, msg) { const c = conns.get(id); if (c?.open) c.send(msg); },
      broadcast(msg, except) { for (const [id, c] of conns) if (id !== except && c.open) c.send(msg); },
      drop(id) { const c = conns.get(id); conns.delete(id); if (c) setTimeout(() => c.close(), 1000); },
      close() { peer.destroy(); },
      get online() { return !peer.disconnected; },
    };
    peer.on('open', () => { opened = true; resolve(api); });
    peer.on('error', e => {
      if (!opened) { peer.destroy(); reject(e); } else console.warn('peer', e.type);
    });
    // Verbindung zum Vermittlungs-Server verloren (z.B. Handy kurz offline): neu anmelden, damit Freunde weiter beitreten können
    peer.on('disconnected', () => setTimeout(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 2000));
    peer.on('connection', c => {
      c.on('open', () => conns.set(c.peer, c));
      c.on('data', d => { if (conns.get(c.peer) === c) h.onData(c.peer, d); });
      c.on('close', () => { if (conns.get(c.peer) === c) { conns.delete(c.peer); h.onLeave(c.peer); } });
    });
  });
}

function peerJoin(code, h) {
  return new Promise((resolve, reject) => {
    const peer = new Peer(opts());
    let done = false, live = false;
    const fail = e => { if (!done) { done = true; clearTimeout(timer); peer.destroy(); reject(e); } };
    const timer = setTimeout(() => fail({ type: 'timeout' }), 25000);
    // Nach dem Verbinden zählt nur die direkte Verbindung; Fehler des Vermittlungs-Servers sind dann egal.
    peer.on('error', e => { if (!done) fail(e); });
    peer.on('disconnected', () => setTimeout(() => { if (live && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 2000));
    peer.on('open', () => {
      if (done) return; // 'open' kommt nach reconnect() erneut – keine zweite Verbindung aufbauen
      const c = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' });
      c.on('open', () => {
        done = live = true;
        clearTimeout(timer);
        resolve({ send: m => { if (c.open) c.send(m); }, close: () => { live = false; peer.destroy(); } });
      });
      c.on('data', d => h.onData(d));
      c.on('close', () => { if (live) { live = false; h.onClose(); } });
    });
  });
}

// Gastgeber: auf beiden Wegen erreichbar. Der eigene Server zählt; PeerJS kommt still dazu, sobald es bereit ist.
export async function host(code, h) {
  const tr = new Map(), list = [];
  const wrap = x => ({ onData: (id, d) => { tr.set(id, x.api); h.onData(id, d); }, onLeave: id => { if (tr.get(id) === x.api) tr.delete(id); h.onLeave(id); } });
  const add = (x, api) => { x.api = api; list.push(api); return api; };
  const rx = {}, px = {};
  let relayErr = null;
  if (RELAY_ON) { try { add(rx, await relayHost(code, wrap(rx))); } catch (e) { relayErr = e; } }
  if (relayErr?.type === 'unavailable-id') throw relayErr;
  const peer = peerHost(code, wrap(px));
  if (!list.length) add(px, await peer);
  else peer.then(api => { if (closed) api.close(); else add(px, api); }, () => {});
  let closed = false;
  return {
    code,
    get relay() { return list.some(a => a.relay); },
    send(id, msg) { tr.get(id)?.send(id, msg); },
    broadcast(msg, except) { for (const a of list) a.broadcast(msg, except); },
    drop(id) { tr.get(id)?.drop(id); tr.delete(id); },
    close() { closed = true; for (const a of list) a.close(); },
    get online() { return list.some(a => a.online); },
  };
}

// Gast: erst der eigene Server, dann PeerJS (falls der Gastgeber eine ältere Version spielt oder die Cloud nicht erreichbar ist)
export async function join(code, h) {
  let err = null;
  if (RELAY_ON) { try { return await relayJoin(code, h); } catch (e) { err = e; } }
  try { return await peerJoin(code, h); } catch (e) { throw err?.type === 'peer-unavailable' && e?.type !== 'peer-unavailable' ? err : e; }
}

export function errorText(e) {
  return {
    'peer-unavailable': 'Keine Insel mit diesem Code gefunden. Ist der Host online?',
    'unavailable-id': 'Dieser Code ist gerade belegt.',
    network: 'Keine Verbindung zum Vermittlungs-Server. Bist du online?',
    'server-error': 'Der Vermittlungs-Server antwortet nicht. Versuch es gleich nochmal.',
    'socket-error': 'Keine Verbindung zum Vermittlungs-Server.',
    'browser-incompatible': 'Dieser Browser unterstützt keinen Multiplayer (WebRTC).',
    timeout: 'Zeitüberschreitung – die Verbindung hat nicht geklappt. Ist das Spiel beim Host geöffnet (Bildschirm an)?',
  }[e?.type] || 'Verbindung fehlgeschlagen (' + (e?.type || e?.message || e) + ')';
}
