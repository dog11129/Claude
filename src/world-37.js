// Inselleben 37 in der Welt: lebendigere Nachbarn – winken, wenn jemand näher kommt, setzen sich ab und zu hin, staunen
// und klatschen, wenn in ihrer Nähe etwas gefangen wird. Die Gesten selbst (wave, sit, laugh, clap) stehen in npc.js.
const now = (w, id) => { const m = w.npcMood[id]; return m && m.until > w.time ? m.mood : null; };
export function life37(w, id, e, moving, off) { // moving: läuft oder ist bei seinem Hobby; off: redet gerade oder ist versteckt
  const t = w.time, d = Math.hypot(e.x - w.target.x, e.z - w.target.z), cur = now(w, id);
  if (off) { if (cur === 'sit') delete w.npcMood[id]; return; }
  if (moving) { if (cur === 'sit') delete w.npcMood[id]; e.sit37 = t + 20 + Math.random() * 40; }
  if (d < 3.4 && !e.in37) { e.in37 = true; if (!cur && t > (e.wave37 || 0)) { w.npcMood[id] = { mood: 'wave', until: t + 1.7 }; e.wave37 = t + 40; } }
  else if (d > 5.5) e.in37 = false;
  if (cur === 'sit' && d < 1.8) delete w.npcMood[id]; // wer angesprochen wird, steht auf
  if (!moving && !cur && d > 2.5 && t > (e.sit37 ??= t + 15 + Math.random() * 40)) { w.npcMood[id] = { mood: 'sit', until: t + 10 + Math.random() * 10 }; e.sit37 = t + 50 + Math.random() * 60; }
}
// Jemand hat hier gerade etwas gefangen: wer in der Nähe steht, dreht sich hin, staunt oder klatscht
export function cheer37(w, x, z) {
  for (const M of [w.npcM, w.visM]) for (const [id, e] of M || []) {
    if (e.m?.visible === false || Math.hypot(e.x - x, e.z - z) > 7 || w.npcTalk?.id === id) continue;
    e.ry = Math.atan2(x - e.x, z - e.z);
    w.npcMood[id] = { mood: Math.random() < 0.5 ? 'surprised' : 'clap', until: w.time + 2.2 };
  }
}
