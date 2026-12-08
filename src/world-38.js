// Inselleben 38 „Wie gemalt“: lebendigere Figuren – wohin der Kopf schaut und wie stark sich jemand in die Kurve legt.
// Reine Hilfsrechnungen für world.js; gezeichnet wird in avatar.js und npc.js.
const diff = (a, b) => ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;

// Alle Figuren, die gerade in der Nähe zu sehen sind (Spieler, Nachbarn, Zugezogene) – einmal je Bild gesammelt
export function heads38(w) {
  const L = [];
  for (const e of w.players.values()) if (e.m.visible) L.push(e);
  for (const M of [w.npcM, w.visM]) for (const e of M?.values() || []) if (e.m.visible && Math.abs(e.x - w.target.x) < 20 && Math.abs(e.z - w.target.z) < 20) L.push(e);
  return L;
}
// Wohin sich der Kopf dreht: zur nächsten Figur im Umkreis, als Winkel relativ zum Körper. null = niemand da (oder hinter dem Rücken)
export function look38(L, e) {
  let best = null, bd = 3.6;
  for (const o of L || []) { if (o === e) continue; const d = Math.hypot(o.x - e.x, o.z - e.z); if (d > 0.3 && d < bd) { bd = d; best = o; } }
  if (!best) return null;
  const a = diff(e.m.rotation.y, Math.atan2(best.x - e.x, best.z - e.z));
  return Math.abs(a) < 1.9 ? a : null;
}
// Wie schnell sich die Figur gerade dreht (geglättet, Bogenmaß je Sekunde) – für die Kurvenlage
export function turn38(e, dt) {
  const ry = e.m.rotation.y, r = diff(e.ry38 ?? ry, ry) / Math.max(dt, 1e-3);
  e.ry38 = ry;
  return e.turn38 = (e.turn38 || 0) + (Math.max(-6, Math.min(6, r)) - (e.turn38 || 0)) * Math.min(1, dt * 8);
}
