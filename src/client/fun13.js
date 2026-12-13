// Inselleben 32 im Browser: Tischspiele (Dart, Billard, Kicker, Tischtennis) und das Vorlagen-Heft für Zimmer.
// Beides sind kleine Blätter über dem Spiel; die Regeln und der Spielstand liegen in src/extras32.js.
import * as E from '../extras32.js';

let C = null, box = null, raf = 0;
export function initFun13(ctx) { C = ctx; }
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function sheet(html) {
  close32();
  box = document.createElement('div');
  box.id = 'sheet32';
  box.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(40,30,50,.45);padding:16px';
  box.innerHTML = `<div style="background:#fff8ef;border-radius:22px;padding:18px;width:min(380px,100%);max-height:86vh;overflow:auto;box-shadow:0 10px 30px rgba(0,0,0,.25);font-size:15px">${html}</div>`;
  box.addEventListener('pointerdown', e => { if (e.target === box) close32(); });
  document.body.append(box);
  return box.firstChild;
}
export function close32() { cancelAnimationFrame(raf); box?.remove(); box = null; }
export const open32 = () => !!box;

// ---------- Am Tisch essen: ein Gericht aus der Tasche wählen (rows: [id, Symbol, Name, Anzahl]) ----------
export function openMeal32(rows, pick, up) {
  const el = sheet(`<b style="font-size:18px">🍽️ Am Tisch essen</b><div style="margin:6px 0 10px;color:#7a6a5a">Was darf es sein?</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px">${rows.map(([id, icon, name, n]) => `<button class="btn small white" data-eat="${esc(id)}">${icon} ${esc(name)} ×${n}</button>`).join('')}</div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn small white" id="m32up">🚶 Aufstehen</button><button class="btn small white" id="m32x">Schließen</button></div>`);
  el.querySelectorAll('[data-eat]').forEach(b => { b.onclick = () => { close32(); pick(b.dataset.eat); }; });
  el.querySelector('#m32up').onclick = () => { close32(); up(); };
  el.querySelector('#m32x').onclick = close32;
}

// ---------- Tischspiele: tippen, wenn der Zeiger im Ziel steht ----------
export function startGame32(g) {
  const G = E.GAMES32[g];
  if (!G) return;
  const [name, icon, , shots, max, text] = G, me = C.G.players[C.G.me]?.key || 'host';
  let n = 0, total = 0, pos = 0, dir = 1, target = 0.5, last = performance.now(), live = true;
  const hits = [];
  const el = sheet(`<b style="font-size:18px">${icon} ${name}</b><div style="margin:6px 0 12px;color:#7a6a5a">${text} ${shots} Versuche.</div>
    <div id="g32bar" style="position:relative;height:46px;border-radius:14px;background:#efe3d2;overflow:hidden;touch-action:none;cursor:pointer">
      <div id="g32zone" style="position:absolute;top:0;bottom:0;width:22%;background:#ffd2e0;border-radius:10px"></div>
      <div id="g32mid" style="position:absolute;top:0;bottom:0;width:4%;background:#ff8fab;border-radius:6px"></div>
      <div id="g32dot" style="position:absolute;top:5px;width:36px;height:36px;margin-left:-18px;font-size:28px;line-height:36px;text-align:center">${icon}</div></div>
    <div id="g32hits" style="min-height:28px;margin:10px 0;font-size:17px"></div><div id="g32info" style="color:#7a6a5a;margin-bottom:12px"></div>
    <div style="display:flex;gap:8px"><button class="btn small pink" id="g32go" style="flex:1">${icon} Jetzt!</button><button class="btn small white" id="g32x">Schließen</button></div>`);
  const $ = id => el.querySelector('#' + id);
  const aim = () => { target = g === 'dart' ? 0.5 : g === 'tennis' ? 0.86 : 0.2 + Math.random() * 0.6; $('g32zone').style.left = (target - 0.11) * 100 + '%'; $('g32mid').style.left = (target - 0.02) * 100 + '%'; };
  const info = () => { const R = C.G.s.u32?.games?.[g], oth = Object.entries(R?.today || {}).find(([k]) => k !== me), day = R?.day === C.G.s.day; $('g32info').textContent = `Dein Rekord: ${R?.best?.[me] || 0}${day && R.today?.[me] != null ? ` · heute: ${R.today[me]}` : ''}${day && oth ? ` · ${C.nameOf?.(oth[0]) || 'zu zweit'} heute: ${oth[1]}` : ''}`; };
  const frame = t => {
    if (!box) return;
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (live) { pos += dir * dt * (0.75 + n * 0.22); if (pos > 1) { pos = 1; dir = -1; } if (pos < 0) { pos = 0; dir = 1; } $('g32dot').style.left = pos * 100 + '%'; }
    raf = requestAnimationFrame(frame);
  };
  const shoot = () => {
    if (!live) { if (n >= shots) { n = 0; total = 0; hits.length = 0; $('g32hits').textContent = ''; $('g32go').textContent = `${icon} Jetzt!`; aim(); } live = true; return; }
    const pts = Math.max(0, Math.round(max * (1 - Math.abs(pos - target) / 0.2)));
    hits.push(pts); total += pts; n++;
    $('g32hits').textContent = hits.map(p => (p >= max ? '🌟' : p >= max * 0.6 ? '🟢' : p > 0 ? '🟡' : '⚪') + p).join('  ') + (n >= shots ? `  =  ${total}` : '');
    C.play(pts >= max ? 'fanfare' : pts ? 'plopp' : 'fail');
    if (n >= shots) { live = false; C.send({ t: 'play32', g, n: total }); $('g32go').textContent = '🔁 Nochmal'; setTimeout(info, 700); }
    else aim();
  };
  $('g32go').onclick = shoot; $('g32bar').onpointerdown = shoot; $('g32x').onclick = close32;
  aim(); info(); raf = requestAnimationFrame(frame);
}

// ---------- Vorlagen-Heft (im Baumodus im Haus) ----------
export function openTpl32(room) {
  const U = C.G.s.u32 || { tpl: [] }, a = room ? { room } : {};
  const count = T => ['items', 'rugs', 'walls', 'tops'].reduce((n, L) => n + Object.keys(T[L] || {}).length, 0);
  const el = sheet(`<b style="font-size:18px">📋 Vorlagen-Heft</b><div style="margin:6px 0 12px;color:#7a6a5a">Merkt euch die Einrichtung dieses Zimmers und baut sie hier oder in einem anderen Zimmer wieder auf. Aufbauen räumt das Zimmer erst leer – alles wandert in die Tasche, nichts geht verloren.</div>
    <div style="display:flex;gap:8px;margin-bottom:12px"><input id="t32name" maxlength="24" placeholder="Name der Vorlage" style="flex:1;min-width:0;border:2px solid #e6d8c6;border-radius:12px;padding:8px 10px;font:inherit"><button class="btn small pink" id="t32save" ${U.tpl.length >= E.TPL_MAX ? 'disabled' : ''}>Merken</button></div>
    ${U.tpl.length ? U.tpl.map((T, i) => `<div style="display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid #eadfce"><div style="flex:1;min-width:0"><b>${esc(T.name)}</b><br><small style="color:#7a6a5a">${count(T)} Stücke · Zimmer ${T.size?.[0]}×${T.size?.[1]}</small></div><button class="btn small white" data-load="${i}">Aufbauen</button><button class="btn small white" data-del="${i}">🗑️</button></div>`).join('') : '<div style="color:#7a6a5a">Noch keine Vorlage gemerkt.</div>'}
    <div style="margin-top:12px;text-align:right"><button class="btn small white" id="t32x">Schließen</button></div>`);
  const again = () => setTimeout(() => { if (box) openTpl32(room); }, 500);
  el.querySelector('#t32x').onclick = close32;
  el.querySelector('#t32save').onclick = () => { C.send({ t: 'tpl32', op: 'save', name: el.querySelector('#t32name').value, ...a }); again(); };
  el.querySelectorAll('[data-del]').forEach(b => { b.onclick = () => { if (b.dataset.sure) { C.send({ t: 'tpl32', op: 'del', i: +b.dataset.del }); again(); } else { b.dataset.sure = 1; b.textContent = 'Wirklich?'; } }; });
  el.querySelectorAll('[data-load]').forEach(b => { b.onclick = () => { if (b.dataset.sure) { C.send({ t: 'tpl32', op: 'load', i: +b.dataset.load, ...a }); close32(); } else { b.dataset.sure = 1; b.textContent = 'Zimmer leeren & aufbauen?'; } }; });
}
