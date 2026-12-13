// Inselleben 35 „Wie im Original“ im Browser: Gespräche mit Auswahl (Frage des Tages, Tausch, Verkauf, Spitzname, Floskel,
// Streit schlichten, Fundsache, Versteckspiel), Fangsprüche, Sachen in der Hand, Fallgruben.
import * as E from '../extras35.js';
import * as S from '../state.js';
import { quipOf } from '../lore35.js';
import { TRASH_QUIP } from '../talk35.js';

let C, list = [], fx = 0;
const $ = id => document.getElementById(id), me = () => C.G.players[C.G.me], myKey = () => me()?.key || 'host';
export function initFun15(ctx) {
  C = ctx;
  const box = document.createElement('div');
  box.id = 'dlg35'; box.className = 'dlgbtns';
  $('dialog').querySelector('.dlgbtns').before(box);
  box.addEventListener('click', e => {
    const b = e.target.closest('button'), G = C.G;
    if (!b || !G?.talk || performance.now() - (G.talk.at || 0) < 350) return;
    const [, a] = list[+b.dataset.i] || [];
    if (a === undefined) return;
    C.play('click');
    if (!a) { C.say('Kein Problem!'); render(list.filter(([, c, extra]) => extra)); return; }
    if (a.ui) { const id = G.talk.id; C.closeTalk(); G.uiAt = { id }; C.panels.show(a.ui); return; }
    if (a.t === 'hide35') { C.send(a); C.closeTalk(); C.fade(); return; } // Augen zu: die drei huschen in ihre Verstecke
    C.send(a);
    render(list.filter(([, c, extra]) => extra && c !== a)); // die Antwort kommt als Sprechblase zurück (taleSay)
  });
}
function render(l) {
  list = l || [];
  $('dlg35').innerHTML = list.map(([label, a, extra], i) => `<button class="btn ${extra ? 'white' : 'pink'}" data-i="${i}">${label}</button>`).join('');
  $('dlg35').classList.toggle('hidden', !list.length);
}
export const clear35 = () => render(null);
// Aus main.openTalk: hat der Nachbar gerade etwas Besonderes zu sagen? (true = dieser Text steht jetzt in der Sprechblase)
export function talk35(id) {
  const G = C.G, s = G.s, h = E.hideNow(s);
  if (h?.spots[id] && !h.found.includes(id)) { C.send({ t: 'hide35', op: 'find', id }); render(null); C.say('Hihi – gefunden! Dabei war mein Versteck so gut.'); return true; }
  const plan = E.talkPlan(s, myKey(), id);
  render(plan ? [...(plan.choices || []).map(([l, a]) => [l, a, false]), ...plan.extras.map(([l, a]) => [l, a, true])] : null);
  if (!plan?.text) return false;
  C.say(plan.text.replace('{p}', E.nickOf(s, myKey(), id) || C.profile.name));
  return true;
}
// Fenster-Knöpfe (data-ui="k:…")
export function ui35(kind, d) {
  const G = C.G, m = me();
  if (kind === 'toy') { G.toy35 = d.id || null; C.panels.sig = null; if (d.id) { C.select('hand', true); C.panels.close(); } } // freie Hand – mit Werkzeug in der Hand sähe man das Spielzeug nicht
  if (kind === 'pit') { const x = Math.round(m.x), z = Math.round(m.z); G.pitSafe = `${x},${z}`; C.send({ t: 'pit35', op: 'set', x, z }); C.panels.close(); }
  if (kind === 'phrase') { C.send({ t: 'talk35', op: 'phrase', id: d.id, text: $('phrase35')?.value || '' }); C.panels.close(); }
}
export const held35 = () => (C.G.toy35 && C.G.sel === 'hand' && C.G.s.inv[C.G.toy35] > 0 ? C.G.toy35 : null);
export const stunned35 = () => (C.G.stun35 || 0) > performance.now();
export const caught35 = id => quipOf(id) || TRASH_QUIP[id] || '';
export function tick35(dt) {
  const G = C.G, s = G?.s, m = G?.players?.[G.me];
  if (!G?.ready || !m) return;
  C.world.key35 = myKey();
  // Fallgrube: wer auf eine tritt, plumpst hinein (die frisch vergrabene unter den eigenen Füßen zählt erst nach dem Weggehen)
  const k = `${Math.round(m.x)},${Math.round(m.z)}`;
  if (G.pitSafe && G.pitSafe !== k) G.pitSafe = null;
  if (s.u35?.pit?.[k] && G.pitSafe !== k && !stunned35() && S.zoneOf(m) === 'island') {
    G.stun35 = performance.now() + 2200; G.pitSafe = k; // bis die Antwort da ist, nicht noch einmal melden
    C.send({ t: 'pit35', op: 'fall', x: Math.round(m.x), z: Math.round(m.z) });
    C.world.burst(m.x, m.z, 'dirt');
  }
  // Wunderkerze sprüht, Seifenblasen steigen – bei allen, die eins in der Hand halten
  if ((fx -= dt) < 0) {
    fx = 0.12;
    for (const p of Object.values(G.players)) {
      if (p.held !== 'wunderkerze' && p.held !== 'seifenblasen') continue;
      C.world.burst(p.x - Math.cos(p.ry) * 0.45, p.z + Math.sin(p.ry) * 0.45, p.held === 'wunderkerze' ? 'sparkle' : 'bubble', 0.9); // an der Spitze, neben der Figur
    }
  }
}
