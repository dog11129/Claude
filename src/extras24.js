// Inselleben 24 „Inselzauber“: die sechs Insel-Erweiterungen (Kiefernwald, Blütenwiese, Kristallhöhle, Sonnenbucht,
// Sonnenhang, Blüteninsel) bekommen je
//  · fünf versteckte Entdeckungen (Entdeckerbuch im Handy – manche nur nachts, morgens, abends, bei Sonne oder Regen,
//    die vierte ab Level 20, die fünfte ab Level 35; auf der Blüteninsel je Ausbaustufe) und eine Belohnung für alle fünf,
//  · einen Andenkenstand mit vier Stücken, bezahlt mit dem, was es dort gibt (Zapfen, Pusteblumen, Leuchtmoos, Sanddollar,
//    Äpfel, Blütenblätter) – das zweite bis vierte Stück ab Level 15, 28 und 40,
//  · etwas, das es nur dort gibt: Wildkamera (Wald), Raupenkasten (Wiese), Kristallbecken (Höhle), Flaschenpost (Bucht),
//    Vogelscheuchen-Werkstatt (Hang – eine Vogelscheuche bringt bei jedem Pflücken ein Stück Obst mehr), Wunschlaternen (Blüteninsel).
// Zustand: s.u24 = { found: { id: Tag }, set: { ort: Tag }, buy: { ort: 1 }, cam: { set }, photos, larva: { k, day }, butter,
//   crys: [ { k, day } | null ×3 ], lamps, post: [ { back } ], fern, scare: { built, on }, fly: { day, who, done }, hello }
import { ITEMS, DISC24 } from './data.js';
import * as S from './state.js';
import { AREAS, areaOf, nodeAt, OBJ24 } from './areas.js';
import * as E19 from './extras19.js';
import * as E22 from './extras22.js';
import { addLove } from './features/love.js';
import { note, fmt, hour, who } from './features/util.js';

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const own = (o, k) => (typeof k === 'string' && Object.hasOwn(o, k) ? o[k] : null); // Eingaben kommen von Mitspielern
const need = s => { if (!s.u24?.crys) migrate24(s); return s.u24; };
const has = (s, cost) => Object.entries(cost).every(([k, n]) => (s.inv[k] || 0) >= n);
const take = (s, cost) => { for (const [k, n] of Object.entries(cost)) S.takeInvX(s, k, n); };
const costTxt = cost => Object.entries(cost).map(([k, n]) => `${n}× ${ITEMS[k]?.icon || ''} ${ITEMS[k]?.name || k}`).join(', ');

// ---------- Die sechs Orte ----------
// stand/work: lokale Lage von Andenkenstand und Werkstück; wr: Halbmesser des Werkstücks; lvl: ab wann es geht
export const PL = {
  wald: { name: 'Kiefernwald', icon: '🌲', at: 'im Kiefernwald', cur: 'kiefernzapfen', keeper: '🐿️ Eichhörnchen Emil', stand: OBJ24.wald.stand, work: OBJ24.wald.work, wr: 0.4, kind: 'cam', wicon: '📷', wname: 'Wildkamera', lvl: 10, reward: 'eulenbaum' },
  wiese: { name: 'Blütenwiese', icon: '🌼', at: 'auf der Blütenwiese', cur: 'pusteblume', keeper: '🐇 Häsin Hanni', stand: OBJ24.wiese.stand, work: OBJ24.wiese.work, wr: 0.55, kind: 'larva', wicon: '🐛', wname: 'Raupenkasten', lvl: 12, reward: 'bluetenbank' },
  hoehle: { name: 'Kristallhöhle', icon: '💎', at: 'in der Kristallhöhle', cur: 'leuchtmoos', keeper: '🦇 Fledermaus Flora', stand: OBJ24.hoehle.stand, work: OBJ24.hoehle.work, wr: 1.1, kind: 'crys', wicon: '💠', wname: 'Kristallbecken', lvl: 14, reward: 'geodenbrunnen' },
  bucht: { name: 'Sonnenbucht', icon: '🏖️', at: 'in der Sonnenbucht', cur: 'sanddollar', keeper: '🦀 Krabbe Karl', stand: [9.5, 2.2], work: [12, -2], wr: 0.4, kind: 'post', wicon: '🍾', wname: 'Flaschenpost', lvl: 16, reward: 'muschelsessel' },
  hang: { name: 'Sonnenhang', icon: '🍎', at: 'am Sonnenhang', cur: 'apfel', keeper: '🐦 Amsel Alma', stand: [-11, 6], work: [0, -8], wr: 0.45, kind: 'scare', wicon: '🌾', wname: 'Vogelscheuchen-Werkstatt', lvl: 8, reward: 'obstlaube' },
  bluete: { name: 'Blüteninsel', icon: '🌸', at: 'auf der Blüteninsel', cur: 'bluetenblatt', keeper: '🕊️ Kranich Kiku', stand: [-5, 5], work: [6, 9.5], wr: 0.7, kind: 'lantern', wicon: '🏮', wname: 'Laternenstand', lvl: 24, stage: 2, reward: 'mondtor' },
};
export const PLACE_IDS = Object.keys(PL);
export const BOTTLE = [12.2, -5.5]; // dort spült die Antwort auf eine Flaschenpost an (Sonnenbucht, lokal)
export const SLOTS = [[-0.6, 0.1], [0, -0.45], [0.6, 0.1]]; // Kristallbecken: drei Plätze (zum Werkstück)

export function open24(s, id) {
  if (id === 'bluete') return E22.stage(s) >= 1;
  if (id === 'bucht' || id === 'hang') return E19.open19(s, id);
  return !!s.areas?.[id];
}
export const workOn = (s, id) => open24(s, id) && !(PL[id].stage && E22.stage(s) < PL[id].stage);
export const workOk = (s, id) => workOn(s, id) && (s.level | 0) >= PL[id].lvl;
// Welcher Ort (und lokale Lage) ist an dieser Weltposition?
export function placeAt(x, z) {
  if (x < -150) { const id = areaOf({ x, z }), A = AREAS[id]; return A ? { id, lx: x - A.x, lz: z - A.z } : null; }
  if (!(Math.abs(x) < 150)) return null;
  if (z < -1950) return { id: 'bluete', lx: x - E22.ISLE.x, lz: z - E22.ISLE.z };
  const id = E19.zone19(z);
  return id ? { id, lx: x - E19.PLACES[id].x, lz: z - E19.PLACES[id].z } : null;
}

// ---------- 🧭 Entdeckungen ----------
export const D24 = DISC24.map(([id, name, icon, sell, place, x, z, when, lvl, hint]) => ({ id, name, icon, place, x, z, when, lvl, hint }));
const WET = ['rain', 'storm', 'snow'];
export const WHEN = {
  any: ['', () => true],
  night: ['🌙 nur nachts', h => h >= 20 || h < 5],
  morning: ['🌅 am frühen Morgen', h => h >= 5 && h < 10],
  evening: ['🌇 am Abend', h => h >= 17 && h < 21],
  sun: ['☀️ bei Sonnenschein', (h, w) => h >= 7 && h < 19 && !WET.includes(w) && w !== 'fog'],
  rain: ['🌧️ bei Regen oder Schnee', (h, w) => WET.includes(w)],
};
export const whenOk = (s, w) => WHEN[w][1](hour(s), s.weather);
export const gateOk = (s, d) => (d.place === 'bluete' ? E22.stage(s) >= d.lvl : (s.level | 0) >= d.lvl);
export const gateTxt = d => (d.place === 'bluete' ? (d.lvl > 1 ? `ab Ausbaustufe ${d.lvl}` : '') : d.lvl > 1 ? `ab Level ${d.lvl}` : '');
// sichtbar (glitzert): Ort offen, Level bzw. Stufe reicht, die Zeit passt, noch nicht gefunden
export const discNow = (s, d) => open24(s, d.place) && gateOk(s, d) && whenOk(s, d.when) && !s.u24?.found?.[d.id];
export const placeDone = (s, id) => D24.filter(d => d.place === id).every(d => s.u24?.found?.[d.id]);
export const rewardsReady = s => PLACE_IDS.filter(id => placeDone(s, id) && !s.u24?.set?.[id]);
function disc24(s, a, out) {
  const U = need(s);
  if (a.op === 'reward') {
    const P = own(PL, a.place);
    if (!P || U.set[a.place] || !placeDone(s, a.place)) return false;
    U.set[a.place] = s.day;
    S.addInvX(s, P.reward, 1);
    s.money += 5000;
    S.addXpX(s, 150, out);
    out.msg = `🧭 Alle Entdeckungen ${P.at}! Als Dank: ${ITEMS[P.reward].icon} ${ITEMS[P.reward].name} und 5.000 Taler.`;
    out.snd = 'fanfare';
    return true;
  }
  const d = D24.find(x => x.id === a.id);
  if (!d || U.found[d.id] || !open24(s, d.place) || !gateOk(s, d) || !whenOk(s, d.when)) return false;
  U.found[d.id] = s.day;
  S.addInvX(s, d.id, 1);
  S.addXpX(s, 25 + d.lvl * 2, out);
  s.stats.disc24 = (s.stats.disc24 || 0) + 1;
  const left = D24.filter(x => x.place === d.place && !U.found[x.id]).length;
  out.msg = `✨ Entdeckt: ${d.icon} ${d.name}! ` + (left ? `Noch ${left} ${PL[d.place].at} – das Entdeckerbuch (Handy ➜ 🧭) hat Hinweise.` : `Alle fünf ${PL[d.place].at} gefunden – im Entdeckerbuch wartet eine Belohnung!`);
  out.snd = 'fanfare';
  return true;
}

// ---------- 🎁 Andenkenstände ----------
export const STAND24 = {
  wald: ['fliegenpilzhocker', 'zapfengirlande', 'rindenlampe', 'holzreh'],
  wiese: ['bienenlampe', 'gaensebluemchenteppich', 'muehlenmodell', 'blumenleiter'],
  hoehle: ['amethystdruse', 'tropfsteinleuchte', 'edelsteintruhe', 'erzlore'],
  bucht: ['seesternkissen', 'leuchtturmlampe', 'surfbrettregal', 'treibholzbank'],
  hang: ['erntekorb', 'apfellampe', 'obstkistenregal', 'apfelschaukel'],
  bluete: ['kirschbonsai', 'papierschirmlampe', 'teetisch', 'pagodenlaterne'],
};
export const STAND_PRICE = [[6, 600, 1], [10, 1500, 15], [16, 4000, 28], [24, 9000, 40]]; // [Stück vom Ort, Taler, ab Level]
function stand24(s, a, out) {
  const P = own(PL, a.place), i = P ? STAND24[a.place].indexOf(a.id) : -1;
  if (i < 0 || !open24(s, a.place)) return false;
  const [n, money, lvl] = STAND_PRICE[i];
  if ((s.level | 0) < lvl) { out.msg = `${P.keeper}: „Das habe ich erst ab Level ${lvl} für euch.“`; return false; }
  if (s.money < money) { out.msg = 'Nicht genug Taler.'; return false; }
  if (!S.takeInvX(s, P.cur, n)) { out.msg = `Dafür braucht ihr ${n}× ${ITEMS[P.cur].icon} ${ITEMS[P.cur].name}.`; return false; }
  s.money -= money;
  S.addInvX(s, a.id, 1);
  need(s).buy[a.place] = 1;
  out.msg = `${P.keeper}: „${ITEMS[a.id].icon} ${ITEMS[a.id].name} – ein Andenken ${P.at}!“`;
  out.snd = 'coin';
  return true;
}

// ---------- 📷 Wildkamera (Kiefernwald) ----------
// [id, Name, Icon, wer kam vorbei, Gewicht, ab Level]
export const ANIMALS = [['fuchs', 'Fuchs', '🦊', 'ein Fuchs', 25, 1], ['reh', 'Reh', '🦌', 'ein Reh', 25, 1], ['dachs', 'Dachs', '🦡', 'ein Dachs', 18, 1],
  ['wildschwein', 'Wildschwein', '🐗', 'eine Wildschwein-Familie', 14, 1], ['uhu', 'Uhu', '🦉', 'ein Uhu', 12, 15], ['luchs', 'Luchs', '🐈', 'ein Luchs', 6, 25]];
export const camReady = s => !!s.u24?.cam && s.u24.cam.set < s.day;
function camPick(s) {
  const U = need(s), pool = ANIMALS.filter(A => (s.level | 0) >= A[5]).map(A => [A[0], A[4] * (U.photos[A[0]] ? 1 : 2)]); // Neues kommt etwas öfter
  let r = Math.random() * pool.reduce((t, p) => t + p[1], 0);
  for (const p of pool) if ((r -= p[1]) < 0) return p[0];
  return pool[0][0];
}
// ---------- 🐛 Raupenkasten (Blütenwiese) ----------
// [id, Name, Futter, Anzahl, ab Level]
export const FALTER = [['lavendel', 'Lavendelfalter', 'lavendel', 2, 1], ['rose', 'Rosenfalter', 'pfingstrose', 2, 1], ['blau', 'Bläuling', 'glockenblume', 2, 1],
  ['orchidee', 'Orchideenfalter', 'orchidee', 2, 18], ['glas', 'Glasflügler', 'morgentau', 3, 24], ['gold', 'Goldfalter', 'goldstaub', 3, 30]];
export const LARVA_DAYS = 2;
export const larvaReady = s => !!s.u24?.larva && s.day >= s.u24.larva.day + LARVA_DAYS;
// ---------- 💠 Kristallbecken (Kristallhöhle) ----------
// [id, Edelstein, Name, ab Level]
export const GEMS24 = [['klar', 'kristall', 'Bergkristall', 1], ['amethyst', 'amethyst', 'Amethyst', 1], ['rubin', 'rubin', 'Rubin', 20], ['saphir', 'saphir', 'Saphir', 20], ['opal', 'opal', 'Opal', 30], ['gold', 'goldnugget', 'Goldnugget', 36]];
export const CRYS_DAYS = 3, MOSS = 2;
export const crysReady = (s, c) => !!c && s.day >= c.day + CRYS_DAYS;
// ---------- 🍾 Flaschenpost (Sonnenbucht) ----------
// [Andenken, wer schreibt, von wo]
export const FERNWEH = [['tikifigur', 'Kailani', 'den Palmeninseln'], ['kokoswindspiel', 'Mele', 'der Kokosbucht'], ['muschelhorn', 'Kapitän Rasmus', 'dem Leuchtturm am Ende der Welt'],
  ['nordlichtglas', 'Sigrid', 'dem hohen Norden'], ['matroschka', 'Anja', 'dem Birkenwald'], ['messingkanne', 'Yusuf', 'der Oasenstadt'], ['kalimba', 'Amara', 'der Savanne'], ['minipyramide', 'Nefi', 'dem großen Fluss']];
export const POST_COST = 300, POST_DAYS = 2, POST_MAX = 3;
export const postBack = s => (s.u24?.post || []).filter(p => p.back <= s.day);
// ---------- 🌾 Vogelscheuchen (Sonnenhang) ----------
// [id, ab Level, Material, Taler]
export const SCARES = [['klassisch', 8, { holz: 6, heu: 4 }, 300], ['kuerbis', 12, { holz: 6, heu: 4, kuerbis: 1 }, 600], ['blume', 18, { holz: 6, heu: 4, pfingstrose: 2 }, 900],
  ['pirat', 25, { holz: 6, heu: 4, sanddollar: 3 }, 1500], ['koenig', 32, { holz: 8, heu: 4, goldbluete: 1 }, 3000], ['regenbogen', 40, { holz: 8, heu: 6, goldstaub: 4 }, 5000]];
export const scareOn = s => (s.u24?.scare?.on && s.u19?.open?.hang ? s.u24.scare.on : null); // steht eine am Hang, gibt jeder Baum ein Stück mehr
// ---------- 🏮 Wunschlaternen (Blüteninsel) ----------
export const LANTERNS = [['kirsch', 24, { bluetenblatt: 5 }, 200], ['herz', 26, { bluetenblatt: 8 }, 400], ['stern', 28, { bluetenblatt: 10 }, 600],
  ['mond', 30, { bluetenblatt: 12 }, 800], ['lotus', 34, { bluetenblatt: 15 }, 1200], ['gold', 38, { bluetenblatt: 10, goldbluete: 1 }, 2000]];
const night = s => hour(s) >= 20 || hour(s) < 5;

function pay(s, cost, money, out) {
  if (s.money < money) { out.msg = 'Nicht genug Taler.'; return false; }
  if (!has(s, cost)) { out.msg = `Dafür braucht ihr ${costTxt(cost)}.`; return false; }
  take(s, cost);
  s.money -= money;
  return true;
}
function werk24(s, a, out) {
  const U = need(s), L = s.level | 0, me = who(s);
  switch (a.op) {
    case 'cam': {
      if (!workOk(s, 'wald')) return false;
      if (camReady(s)) {
        const k = camPick(s), A = ANIMALS.find(x => x[0] === k);
        U.cam = null;
        U.photos[k] = (U.photos[k] || 0) + 1;
        S.addInvX(s, 'foto_' + k, 1);
        S.addXpX(s, 20, out);
        out.msg = `📷 Heute Nacht war ${A[3]} an der Kamera! ${A[2]} Das Foto kommt gerahmt in die Tasche.`;
        out.snd = 'found';
        return true;
      }
      if (U.cam) return false;
      U.cam = { set: s.day };
      out.msg = '📷 Wildkamera aufgestellt. Morgen schaut ihr nach, wer in der Nacht vorbeikam!';
      out.snd = 'click';
      return true;
    }
    case 'larva': {
      const F = FALTER.find(f => f[0] === a.k);
      if (!F || !workOk(s, 'wiese') || U.larva) return false;
      if (L < F[4]) { out.msg = `🐛 ${F[1]}: ab Level ${F[4]}.`; return false; }
      if (!pay(s, { [F[2]]: F[3] }, 0, out)) return false;
      U.larva = { k: F[0], day: s.day };
      out.msg = `🐛 Eine kleine Raupe knabbert an ${ITEMS[F[2]].name}. In ${LARVA_DAYS} Tagen schlüpft ein ${F[1]}!`;
      out.snd = 'plant';
      return true;
    }
    case 'hatch': {
      if (!larvaReady(s)) return false;
      const F = FALTER.find(f => f[0] === U.larva.k);
      U.larva = null;
      U.butter[F[0]] = (U.butter[F[0]] || 0) + 1;
      S.addInvX(s, 'falter_' + F[0], 1);
      S.addXpX(s, 30, out);
      out.msg = `🦋 Ein ${F[1]} schlüpft und flattert über die Wiese! Häsin Hanni bastelt euch ein ${F[1]}-Mobile zur Erinnerung.`;
      out.snd = 'fanfare';
      return true;
    }
    case 'grow': {
      const G = GEMS24.find(g => g[0] === a.k), i = a.slot;
      if (!G || !Number.isInteger(i) || !SLOTS[i] || U.crys[i] || !workOk(s, 'hoehle')) return false;
      if (L < G[3]) { out.msg = `💠 ${G[2]}-Kristalle: ab Level ${G[3]}.`; return false; }
      if (!pay(s, { [G[1]]: 1, leuchtmoos: MOSS }, 0, out)) return false;
      U.crys[i] = { k: G[0], day: s.day };
      out.msg = `💠 ${ITEMS[G[1]].icon} ${G[2]} liegt im leuchtenden Wasser. In ${CRYS_DAYS} Tagen ist ein Kristall gewachsen.`;
      out.snd = 'water';
      return true;
    }
    case 'harvest': {
      const i = a.slot, c = Number.isInteger(i) ? U.crys[i] : null;
      if (!crysReady(s, c)) return false;
      U.crys[i] = null;
      U.lamps[c.k] = (U.lamps[c.k] || 0) + 1;
      S.addInvX(s, 'kristalllampe_' + c.k, 1);
      S.addXpX(s, 40, out);
      out.msg = `💎 Ein prächtiger Kristall! Fledermaus Flora setzt ihn auf einen Fuß: ${ITEMS['kristalllampe_' + c.k].name}.`;
      out.snd = 'mine';
      return true;
    }
    case 'send': {
      if (!workOk(s, 'bucht')) return false;
      if (U.post.length >= POST_MAX) { out.msg = `🍾 Schon ${POST_MAX} Flaschen unterwegs – wartet erst auf Antwort.`; return false; }
      if (!pay(s, {}, POST_COST, out)) return false;
      U.post.push({ back: s.day + POST_DAYS });
      out.msg = `🍾 Brief geschrieben, Korken drauf – und hinaus aufs Meer! In ${POST_DAYS} Tagen spült hier vielleicht eine Antwort an.`;
      out.snd = 'splash';
      return true;
    }
    case 'open': {
      const i = U.post.findIndex(p => p.back <= s.day);
      if (i < 0) return false;
      U.post.splice(i, 1);
      const left = FERNWEH.filter(f => !U.fern[f[0]]), [k, name, from] = (left.length ? left : FERNWEH)[Math.floor(Math.random() * (left.length || FERNWEH.length))];
      const m = 50 + Math.floor(Math.random() * 4) * 50; // weniger als die Flasche kostet: Flaschenpost ist kein Geldautomat
      U.fern[k] = (U.fern[k] || 0) + 1;
      S.addInvX(s, k, 1);
      s.money += m;
      S.addXpX(s, 25, out);
      note(s, `🍾 Antwort von ${name}`, `Hallo ihr zwei!\nEure Flaschenpost ist bis zu mir nach ${from} geschwommen – was für eine Freude! Als kleines Andenken lege ich euch ${ITEMS[k].icon} ${ITEMS[k].name} bei, und ${fmt(m)} Taler für die nächste Flasche.\nSchreibt mir wieder!\nAlles Liebe, ${name}`);
      out.msg = `🍾 Eine Antwort von ${name} aus ${from}: ${ITEMS[k].icon} ${ITEMS[k].name} und ${fmt(m)} Taler!`;
      out.snd = 'fanfare';
      return true;
    }
    case 'scare': {
      const C = SCARES.find(c => c[0] === a.k);
      if (!C || !workOk(s, 'hang') || U.scare.built[C[0]]) return false;
      if (L < C[1]) { out.msg = `🌾 Diese Vogelscheuche: ab Level ${C[1]}.`; return false; }
      if (!pay(s, C[2], C[3], out)) return false;
      U.scare.built[C[0]] = 1;
      U.scare.on = C[0];
      S.addInvX(s, 'scheuche_' + C[0], 1);
      S.addXpX(s, 30, out);
      out.msg = `🌾 ${ITEMS['scheuche_' + C[0]].name} steht jetzt am Hang – jeder Baum gibt beim Pflücken ein Stück mehr. Ein Nachbau für eure Insel liegt in der Tasche.`;
      out.snd = 'level';
      return true;
    }
    case 'set': {
      if (!workOk(s, 'hang') || !SCARES.some(c => c[0] === a.k) || !Object.hasOwn(U.scare.built, a.k) || U.scare.on === a.k) return false;
      U.scare.on = a.k;
      out.msg = `🌾 ${ITEMS['scheuche_' + a.k].name} bewacht jetzt den Hang.`;
      return true;
    }
    case 'craft': {
      const C = LANTERNS.find(c => c[0] === a.k);
      if (!C || !workOk(s, 'bluete')) return false;
      if (L < C[1]) { out.msg = `🏮 Diese Laterne: ab Level ${C[1]}.`; return false; }
      if (!pay(s, C[2], C[3], out)) return false;
      S.addInvX(s, 'laterne_' + C[0], 1);
      out.msg = `🏮 ${ITEMS['laterne_' + C[0]].name} gefaltet! Nachts hier steigen lassen – oder zu Hause aufstellen.`;
      out.snd = 'plopp';
      return true;
    }
    case 'fly': {
      const C = LANTERNS.find(c => c[0] === a.k);
      if (!C || !workOk(s, 'bluete') || !night(s)) return false;
      if (U.fly?.day !== s.day) U.fly = { day: s.day, who: {} };
      if (U.fly.who[me]) { out.msg = '🏮 Eure Laterne schwebt schon – heute Nacht ist der andere dran.'; return false; }
      if (!S.takeInvX(s, 'laterne_' + C[0], 1)) return false;
      U.fly.who[me] = C[0];
      if (Object.keys(U.fly.who).length >= 2 && !U.fly.done) {
        U.fly.done = 1;
        s.stats.sky24 = (s.stats.sky24 || 0) + 1;
        addLove(s, 25, out);
        S.addXpX(s, 60, out);
        out.msg = '🏮 Zwei Wunschlaternen steigen nebeneinander in den Nachthimmel – ein Lichterhimmel nur für euch. +25 Herzpunkte';
      } else {
        addLove(s, 5, out);
        S.addXpX(s, 15, out);
        out.msg = '🏮 Eure Wunschlaterne steigt leuchtend über die Blüteninsel. Lasst ihr heute Nacht noch eine zu zweit steigen?';
      }
      out.snd = 'love';
      return true;
    }
  }
  return false;
}

// ---------- Wo man nicht durchläuft, was man antippt ----------
export function blocked24(s, id, lx, lz) {
  const P = own(PL, id);
  if (!P || !open24(s, id)) return false;
  if (Math.abs(lx - P.stand[0]) < 0.85 && Math.abs(lz - P.stand[1]) < 0.5) return true;
  return workOn(s, id) && Math.hypot(lx - P.work[0], lz - P.work[1]) < P.wr;
}
const lv = (P, txt) => ({ label: `${P.wicon} ${P.wname} · ab Level ${P.lvl}${txt || ''}`, tiles: [] });
function work(s, id) {
  const P = PL[id], U = need(s);
  if ((s.level | 0) < P.lvl) return lv(P);
  if (id === 'wald') return camReady(s) ? { a: { t: 'werk24', op: 'cam' }, label: '📷 Wildkamera: Wer war heute Nacht da?', tiles: [] }
    : U.cam ? { label: '📷 Die Kamera wartet auf die Nacht – morgen gibt es ein Foto', tiles: [] } : { a: { t: 'werk24', op: 'cam' }, label: '📷 Wildkamera aufstellen', tiles: [] };
  if (id === 'wiese') return larvaReady(s) ? { a: { t: 'werk24', op: 'hatch' }, label: '🦋 Der Falter schlüpft – zuschauen!', tiles: [] }
    : { ui: 'werk24', label: U.larva ? `🐛 Raupenkasten · noch ${U.larva.day + LARVA_DAYS - s.day} Tag(e)` : '🐛 Raupenkasten', tiles: [] };
  if (id === 'hoehle') return { ui: 'werk24', label: `💠 Kristallbecken${U.crys.some(c => crysReady(s, c)) ? ' · ✨ ein Kristall ist fertig!' : ''}`, tiles: [] };
  if (id === 'bucht') {
    if (postBack(s).length) return { a: { t: 'werk24', op: 'open' }, label: '🍾 Eine Antwort ist angespült – öffnen!', tiles: [] };
    return U.post.length >= POST_MAX ? { label: `🍾 ${POST_MAX} Flaschen sind unterwegs`, tiles: [] }
      : { a: { t: 'werk24', op: 'send' }, label: `🍾 Flaschenpost losschicken (${POST_COST} Taler)${U.post.length ? ` · ${U.post.length} unterwegs` : ''}`, tiles: [] };
  }
  if (id === 'hang') return { ui: 'werk24', label: '🌾 Vogelscheuchen-Werkstatt', tiles: [] };
  return { ui: 'werk24', label: night(s) ? '🏮 Laternenstand · heute Nacht Laternen steigen lassen' : '🏮 Laternenstand', tiles: [] };
}
export function resolve24(s, id, lx, lz) {
  const P = own(PL, id);
  if (!P || !open24(s, id)) return null;
  const U = need(s);
  if (Math.abs(lx - P.stand[0]) < 1.5 && Math.abs(lz - P.stand[1]) < 1.2) return { ui: 'stand24', label: `🎁 Andenkenstand · ${P.keeper}`, tiles: [] };
  if (workOn(s, id) && Math.hypot(lx - P.work[0], lz - P.work[1]) < P.wr + 1.0) return work(s, id);
  if (id === 'bucht' && postBack(s).length && Math.hypot(lx - BOTTLE[0], lz - BOTTLE[1]) < 1.1) return { a: { t: 'werk24', op: 'open' }, label: '🍾 Eine Antwort ist angespült – öffnen!', tiles: [] };
  if (nodeAt(id, Math.round(lx), Math.round(lz))) return null; // Pilz, Beere, Fundstelle … gehen vor
  for (const d of D24) {
    if (d.place !== id || U.found[d.id] || Math.hypot(lx - d.x, lz - d.z) > 1.1) continue;
    if (!gateOk(s, d)) return { label: `❔ Hier ist etwas verborgen … (${gateTxt(d)})`, tiles: [] };
    if (!whenOk(s, d.when)) return { label: `❔ Hier glitzert es manchmal … ${WHEN[d.when][0]}`, tiles: [] };
    return { a: { t: 'disc24', id: d.id }, label: `✨ ${d.name} entdecken!`, tiles: [] };
  }
  return null;
}
// Aus resolveOff (state.js): Sonnenbucht, Sonnenhang, Blüteninsel – der Punkt vor der Figur
export function resolveOff24(s, me, at) {
  const px = at ? at.x : me.x + Math.sin(me.ry) * 0.9, pz = at ? at.z : me.z + Math.cos(me.ry) * 0.9, p = placeAt(px, pz);
  return p ? resolve24(s, p.id, p.lx, p.lz) : null;
}

// ---------- Levelweg ----------
export function perks24(l) {
  const out = [];
  for (const P of Object.values(PL)) if (P.lvl === l) out.push(`${P.wicon} ${P.wname} ${P.at}${P.stage ? ' (ab Ausbaustufe 2)' : ''}`);
  STAND_PRICE.forEach(([, , v], i) => { if (i && v === l) out.push(`🎁 Andenkenstände: das ${i + 1}. Stück`); });
  if (l === 20) out.push('🧭 Die vierte Entdeckung auf jeder Insel-Erweiterung');
  if (l === 35) out.push('🧭 Die fünfte Entdeckung auf jeder Insel-Erweiterung');
  for (const C of SCARES.slice(1)) if (C[1] === l) out.push(`🌾 Neue Vogelscheuche: ${ITEMS['scheuche_' + C[0]].name}`);
  for (const C of LANTERNS.slice(1)) if (C[1] === l) out.push(`🏮 Neue Wunschlaterne: ${ITEMS['laterne_' + C[0]].name}`);
  for (const F of FALTER) if (F[4] === l && l > 1) out.push(`🦋 Neuer Falter im Raupenkasten: ${F[1]}`);
  for (const G of GEMS24) if (G[3] === l && l > 1) out.push(`💠 ${G[2]}-Kristalle im Kristallbecken`);
  for (const A of ANIMALS) if (A[5] === l && l > 1) out.push(`📷 Vor der Wildkamera: ${A[1]}`);
  return out;
}

// ---------- Laden, Begrüßung ----------
const days = o => Object.fromEntries(Object.entries(obj(o)).filter(([k, v]) => Number.isInteger(v)));
const counts = (o, ok) => Object.fromEntries(Object.entries(obj(o)).filter(([k, v]) => ok(k) && Number.isInteger(v) && v > 0));
export function migrate24(s) {
  const U = s.u24 = obj(s.u24);
  U.found = Object.fromEntries(Object.entries(days(U.found)).filter(([k]) => D24.some(d => d.id === k)));
  U.set = Object.fromEntries(Object.entries(days(U.set)).filter(([k]) => PLACE_IDS.includes(k)));
  U.buy = Object.fromEntries(Object.keys(obj(U.buy)).filter(k => PLACE_IDS.includes(k)).map(k => [k, 1]));
  U.cam = U.cam && Number.isInteger(U.cam.set) ? { set: U.cam.set } : null;
  U.photos = counts(U.photos, k => ANIMALS.some(A => A[0] === k));
  U.larva = U.larva && FALTER.some(f => f[0] === U.larva.k) && Number.isInteger(U.larva.day) ? { k: U.larva.k, day: U.larva.day } : null;
  U.butter = counts(U.butter, k => FALTER.some(f => f[0] === k));
  U.crys = SLOTS.map((_, i) => { const c = Array.isArray(U.crys) ? U.crys[i] : null; return c && GEMS24.some(g => g[0] === c.k) && Number.isInteger(c.day) ? { k: c.k, day: c.day } : null; });
  U.lamps = counts(U.lamps, k => GEMS24.some(g => g[0] === k));
  U.post = (Array.isArray(U.post) ? U.post : []).filter(p => p && Number.isInteger(p.back)).slice(0, POST_MAX).map(p => ({ back: p.back }));
  U.fern = counts(U.fern, k => FERNWEH.some(f => f[0] === k));
  const sc = obj(U.scare), built = Object.fromEntries(Object.keys(obj(sc.built)).filter(k => SCARES.some(c => c[0] === k)).map(k => [k, 1]));
  U.scare = { built, on: typeof sc.on === 'string' && Object.hasOwn(built, sc.on) ? sc.on : null };
  if (U.fly && !(Number.isInteger(U.fly.day) && U.fly.who && typeof U.fly.who === 'object' && !Array.isArray(U.fly.who))) delete U.fly;
}
// nur beim Gastgeber (tickX): einmal der Begrüßungsbrief
export function tick24(s) {
  const U = need(s);
  if (U.hello) return false;
  U.hello = 1;
  note(s, '🧭 Neu: Inselzauber', 'Ihr Lieben,\nauf euren Insel-Erweiterungen gibt es jetzt viel mehr zu entdecken:\n🧭 Fünf versteckte Entdeckungen an jedem Ort – Kiefernwald, Blütenwiese, Kristallhöhle, Sonnenbucht, Sonnenhang und Blüteninsel. Manche zeigen sich nur nachts, morgens, abends, bei Sonne oder Regen. Hinweise stehen im Handy unter Sammeln ➜ 🧭 Entdecker.\n🎁 An jedem Ort ein Andenkenstand.\n📷 Wildkamera im Wald, 🐛 Raupenkasten auf der Wiese, 💠 Kristallbecken in der Höhle, 🍾 Flaschenpost in der Bucht, 🌾 Vogelscheuchen am Hang und 🏮 Wunschlaternen auf der Blüteninsel.\nViel Spaß beim Stöbern!\nEuer Bürgermeister');
  return true;
}
export const E24_ACTIONS = { disc24, stand24, werk24 };
