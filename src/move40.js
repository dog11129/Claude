// Inselleben 40 „Wie von selbst“: Laufen fühlt sich an wie im Original.
// Nur reine Rechnungen (laufen beim Spieler, keine Grafik, kein Spielstand) – darum auch in Node testbar.

// Ein Schritt mit Gleiten: erst getrennt nach x und z (an Wänden entlang), dann – wenn man fast frontal eine Kante
// streift – seitlich drumherum schieben statt hängenzubleiben. Frontal mitten auf ein Hindernis bleibt man stehen.
const NUDGE = [0.1, 0.2, 0.3]; // weiter nicht: wer mittig gegen ein Feld läuft (0,5 bis zur Kante), bleibt davor stehen
export function slideMove(x, z, dx, dz, free, slide = true) {
  const n = Math.ceil(Math.hypot(dx, dz) / 0.2); // bei wenig Bildern je Sekunde (Handy) in kleinen Schritten – sonst bleibt man ein Stück vor jedem Hindernis stehen
  if (n > 1) { let p = [x, z]; for (let i = 0; i < n && i < 20; i++) p = slideMove(p[0], p[1], dx / n, dz / n, free, slide); return p; }
  let nx = x, nz = z;
  if (dx && free(x + dx, z)) nx = x + dx;
  if (dz && free(nx, z + dz)) nz = z + dz;
  const want = Math.hypot(dx, dz);
  if (!slide || want < 1e-6 || Math.hypot(nx - x, nz - z) > want * 0.5) return [nx, nz]; // vor einer Tür nicht vorbeigleiten
  const alongZ = Math.abs(dz) >= Math.abs(dx); // Hauptrichtung
  for (const d of NUDGE) for (const sg of [1, -1]) {
    const ox = alongZ ? d * sg : 0, oz = alongZ ? 0 : d * sg;
    if (free(x + ox, z + oz) && free(x + ox + (alongZ ? 0 : dx), z + oz + (alongZ ? dz : 0))) {
      const k = Math.min(1, want / d); // seitlich höchstens so schnell, wie man läuft
      return [x + ox * k, z + oz * k];
    }
  }
  return [nx, nz];
}

// Anlaufen und Rennen weich: aus dem Stand in gut 0,15 s auf volles Tempo, ins Rennen in gut 0,3 s
export const ease = (cur, target, dt, rate) => cur + (target - cur) * Math.min(1, dt * rate);

// Gegen eine Tür laufen = hineingehen (wie im Original): Haus, Museum, Nachbarhäuser, Tor zur Bummelgasse und die Tore
// zu den Gebieten. Nur wenn man nach Norden (zur Tür hin) drückt – seitlich an der Wand entlang passiert nichts.
export const isDoor = r => !!r && !r.a && !r.ui && (!!r.enter || !!r.visit || (typeof r.go === 'string' && /^(wald|wiese|hoehle|street|xroom:museum)$/.test(r.go)));
export const towardDoor = (wx, wz) => wz < -0.3 && -wz > Math.abs(wx) * 0.8;
// Feste Gebäude haben die Tür vorn in der Mitte (Süden): nur dort, nach Norden drückend. Tore und Häuschen der Zugezogenen
// sind ein Feld groß – da genügt es, dagegen zu laufen.
export function doorFront(r, me, [wx, wz] = [0, 0], buildingAt, BUILDINGS) {
  const t = r?.tiles?.[0], B = t && BUILDINGS[buildingAt(t[0], t[1])];
  return !B || (towardDoor(wx, wz) && Math.abs(me.x - B.cx) <= 1.1 && me.z > B.z1);
}
export const PUSH_T = 0.18; // so lange gegen die Tür drücken, bis man hineingeht (Sekunden)
