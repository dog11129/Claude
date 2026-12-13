// Misst alle Möbel an ihren echten Modellen aus und schreibt src/furni-tops.js:
//   FURN_TOP   – Möbel mit Abstellfläche und deren Höhe (Tische, Kommoden, Theken …)
//   FURN_SMALL – kleine Deko, die auf eine Abstellfläche passt
//   FURN_CUT   – kleine Deko mit eigenem Tischchen: so hoch ist es (auf einer Abstellfläche wird nur der Teil darüber gezeigt)
// Aufruf (Spiel läuft lokal, z. B. python3 -m http.server 8080; braucht Playwright und Chrome):
//   node tools/furni-tops.cjs [http://127.0.0.1:8080] [ordner-für-prüfbilder]
// Nach neuen Möbeln einfach neu laufen lassen. Ausnahmen von Hand stehen unten in NO_TOP / NO_SMALL / YES_SMALL.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const NO_TOP = ['elstertruhe', 'klavier', 'plattenspieler', 'badezuber', 'spielzeugkiste', 'kaminholz', 'kraeutertoepfe', 'kakaotablett', 'spieltisch', 'puzzletisch', 'teetischchen', 'servierwagen', 'hausmodell', 'momenteglas', 'aquarium', 'terrarium', 'naehmaschine', 'schnitzbank', 'webstuhl', 'herd', 'holzherd', 'steinbackofen', 'zimtofen', 'spuelstein', 'kaffeemaschine', 'toilette', 'dusche', 'badewanne', 'waschtisch', 'kratzbaum', 'greifautomat', 'flipper', 'kakaoecke', 'shaketheke'];
const NO_SMALL = ['bistrotisch', 'zimtofen', 'teetischchen', 'servierwagen', 'maltafel', 'schneiderpuppe', 'papierkorb', 'waeschekorb', 'katzenbett', 'kaminholz', 'holzschlitten', 'spielzeugkiste', 'kiste', 'seekiste', 'kapitaenstruhe', 'piratentruhe', 'apfelkiste', 'treppe_runter', 'ventilator', 'schaukelpferd', 'momenteglas', 'hausmodell'];
const NO_TOP_END = /_(herd|wanne|waschtisch)$/; // Inselleben 25: Herd, Badewanne und Waschtisch jeder Serie
NO_TOP.push('deckenleiter'); // Inselleben 25: die Sprossen sind keine Abstellfläche
NO_SMALL.push('zweigvase', 'deckenkorb', 'deckenleiter', 'schirmstaender', 'zeitungskorb', 'kissenstapel', 'kaufladen', 'riesenhase', 'bodenlaterne', 'katzenhoehle'); // Inselleben 25: stehen auf dem Boden
NO_TOP.push('mikrowelle', 'wiege', 'spielautomat', 'popcornmaschine', 'karaokeanlage'); NO_SMALL.push('staubsauger', 'bongos', 'futternaepfe'); // Inselleben 31: die Mikrowelle steht selbst auf der Arbeitsplatte
NO_TOP.push('plattenkiste', 'muschelwanne', 'zauberkessel', 'drehorgel', 'bastelwagen'); NO_SMALL.push('fussbad', 'personenwaage', 'kofferstapel', 'puppenwagen', 'wichteltuer', 'kaminbesteck', 'saxophon', 'bastelwagen', 'zauberkessel'); // Inselleben 43: oben liegt schon etwas bzw. steht auf dem Boden
const YES_CUT = ['tischlampe', 'blumenvase', 'schreibmaschine']; // stehen auf einem eigenen Tischchen (an Bildern geprüft)
(async () => {
  const base = process.argv[2] || 'http://127.0.0.1:8080', sheets = process.argv[3];
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage(); page.setDefaultTimeout(120000);
  await page.goto(base + '/index.html?cloud=http://127.0.0.1:9');
  await page.waitForFunction(() => window.__game && document.getElementById('loading').classList.contains('off'), null, { timeout: 120000 });
  await page.waitForFunction(() => window.__game.furnReady !== false, null, { timeout: 600000 }); // Inselleben 42: Möbel-Pakete laden nach dem Start – mit den echten Modellen messen
  const out = await page.evaluate(async ([NO_TOP, NO_SMALL, YES_CUT, NO_TOP_END]) => {
    const THREE = await import('./vendor/three.module.min.js'), A = await import('./src/assets.js'), FU = await import('./src/furniture.js'), S = await import('./src/state.js');
    const F = FU.FURNITURE, ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), top = {}, small = [], cut = {}, info = {};
    const probe = S.migrate(S.newFarm('P')); probe._who = 'host'; probe.up.house = 5;
    for (const [k, f] of Object.entries(F)) {
      const m = A.model(k) || FU.makeFurniture(k);
      m.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(m);
      if (!Number.isFinite(b.min.x)) continue;
      const w = b.max.x - b.min.x, d = b.max.z - b.min.z, h = b.max.y;
      info[k] = [+w.toFixed(2), +h.toFixed(2), +d.toFixed(2)];
      if (f.wall || f.rug) continue;
      // wird das Möbel beim Antippen benutzt (Fenster, Sitzen, Schlafen, Tür)? Dann taugt es nicht als Deko zum Abstellen
      probe.home.items = { '0,0': { k, r: 0 } };
      let r = null; try { r = S.resolve(probe, { x: S.HOME_X, z: f.d + 0.4, ry: Math.PI }, 'hand'); } catch { /* */ }
      const used = !!(r && (r.ui || (r.a && r.a.t !== 'hlamp') || r.go || r.sit || r.sleep)); // ein Lichtschalter zählt nicht: Lampen bleiben Deko
      // Abstellfläche: an jeder Kachel neun Strahlen von oben; die häufigste Höhe muss auch in der Mitte liegen (dort steht die Deko).
      // Mehrere Kacheln dürfen verschieden hoch sein (Bett: Decke und Kissen); -1 = auf dieser Kachel geht nichts.
      if (!f.sit && f.solid && !NO_TOP.includes(k) && !new RegExp(NO_TOP_END).test(k) && !['pflanzen', 'licht'].includes(f.cat) && h > 0.3) {
        const hs = [], tol = f.bed ? 0.07 : 0.035;
        for (let i = 0; i < f.w; i++) for (let j = 0; j < f.d; j++) {
          const cx = i - (f.w - 1) / 2, cz = j - (f.d - 1) / 2, ys = [];
          for (const dx of [-0.17, 0, 0.17]) for (const dz of [-0.17, 0, 0.17]) { ray.set(new THREE.Vector3(cx + dx, 5, cz + dz), down); const hit = ray.intersectObject(m, true)[0]; ys.push(hit ? +hit.point.y.toFixed(2) : -1); }
          const mode = ys.slice().sort((a, b) => ys.filter(v => Math.abs(v - b) < tol).length - ys.filter(v => Math.abs(v - a) < tol).length)[0];
          const near = ys.filter(v => Math.abs(v - mode) < tol);
          hs.push(near.length >= (f.bed ? 5 : 6) && Math.abs(ys[4] - mode) < tol + 0.015 && mode >= 0.26 && mode <= 2.0 ? +Math.max(...near).toFixed(2) : -1);
        }
        const okH = hs.filter(v => v > 0);
        if (okH.length && (f.bed || okH.length === hs.length)) top[k] = Math.max(...hs) - Math.min(...hs) < 0.03 ? Math.max(...hs) : hs;
      }
      // Kleine Deko: passt auf ein halbes Feld und ist höchstens 95 cm hoch. Ein paar ältere Stücke stehen auf einem eigenen
      // Tischchen (YES_CUT) – dessen Höhe wird gesucht: die niedrigste größere ebene Fläche über dem Boden. Auf einer
      // Abstellfläche zeigt die Welt nur den Teil darüber.
      if (f.w === 1 && f.d === 1 && !f.sit && !f.bed && !f.store && !f.tank && !used && f.rare !== 'xroom' && !NO_SMALL.includes(k) && !top[k] && w <= 0.8 && d <= 0.8 && b.min.y > -0.05 && b.min.y < 0.2) {
        let p = 0;
        if (YES_CUT.includes(k)) {
          const ys = [];
          for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { ray.set(new THREE.Vector3(i * 0.1, 5, j * 0.1), down); const hit = ray.intersectObject(m, true)[0]; if (hit && hit.point.y >= 0.25 && hit.point.y <= 0.85) ys.push(+hit.point.y.toFixed(2)); }
          ys.sort((a, b) => a - b);
          for (const y of ys) if (ys.filter(v => Math.abs(v - y) < 0.02).length >= 6) { p = y; break; }
        }
        if (h - p <= 0.95) { small.push(k); if (p > 0) cut[k] = p; }
      }
    }
    return { top, small, cut, info, all: Object.keys(F).length };
  }, [NO_TOP, NO_SMALL, YES_CUT, NO_TOP_END.source]);
  const file = `// Erzeugt von tools/furni-tops.cjs (misst die echten Modelle aus) – nicht von Hand ändern, sondern neu erzeugen.
// FURN_TOP: Möbel mit Abstellfläche und deren Höhe · FURN_SMALL: kleine Deko, die auf eine Abstellfläche passt ·
// FURN_CUT: kleine Deko mit eigenem Tischchen (Höhe) – auf einer Abstellfläche zeigt die Welt nur den Teil darüber.
export const FURN_TOP = ${JSON.stringify(out.top).replace(/,"/g, ', "').replace(/"(\w+)":/g, '$1: ').replace(/{/, '{ ').replace(/}$/, ' }')}; // Zahl = überall gleich hoch, Liste = je Kachel (-1: dort nicht)
export const FURN_SMALL = ${JSON.stringify(out.small).replace(/","/g, "', '").replace(/"/g, "'")};
export const FURN_CUT = ${JSON.stringify(out.cut).replace(/,"/g, ', "').replace(/"(\w+)":/g, '$1: ').replace(/{/, '{ ').replace(/}$/, ' }')};
`;
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'furni-tops.js'), file);
  console.log(`${out.all} Möbel · ${Object.keys(out.top).length} Abstellflächen · ${out.small.length} kleine Deko (${Object.keys(out.cut).length} mit eigenem Tischchen)`);
  if (sheets) fs.writeFileSync(path.join(sheets, 'tops.json'), JSON.stringify(out));
  await browser.close();
})().catch(e => { console.error(String(e).slice(0, 800)); process.exit(1); });
