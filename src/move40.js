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

// Vor einer Tür (Haus, Museum, Nachbarhäuser, Tore zu den Gebieten und zur Bummelgasse) gleitet man nicht seitlich vorbei:
// man bleibt davor stehen und geht mit E hinein
export const isDoor = r => !!r && !r.a && !r.ui && (!!r.enter || !!r.visit || (typeof r.go === 'string' && /^(wald|wiese|hoehle|street|xroom:museum)$/.test(r.go)));
