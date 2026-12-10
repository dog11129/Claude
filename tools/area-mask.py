# Misst feste Deko an den echten Modellen aus und schreibt src/areas-mask.js: je Ort die Felder (0,2 m), auf denen auf
# Körperhöhe (0,45–1,1 m) etwas steht. Dort kann man nicht mehr hindurchlaufen (areas.js decoBlock, state.js blocked).
# - die drei Gebiete (Kiefernwald, Blütenwiese, Kristallhöhle): Tropfsteine, Kristallgruppen, umgefallene Stämme, Felsen,
#   Büsche, Heuballen, Schaukelbaum, Leitern, Bachsteine
# - die übrigen Orte (ZONES): Büsche und Felsen im Moor, Kisten, Stand und Vogelscheuche am Sonnenhang, Rezeption der
#   Sonnenbucht, Hängematte, Fackeln und Sandburg der Tropeninsel, Felsen im Riff, Mast und Felsen am Wrack, Kraterrand
#   python3 tools/area-mask.py        (braucht: pip install playwright und Chrome)
# Neu laufen lassen, wenn sich die Deko dieser Orte ändert (zones.js, world-extra*.js, world-41.js).
import asyncio, json, os, functools, threading, http.server, socketserver
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
NAMES = r'^(zone13_(cave|extra|decor)_|a41_(bach|krone)|(rosenstrauch|fliederbusch|heu)$)'  # Bänke, Laternen, Tafel: areas.js propBlock
# Übrige Orte: Name ➜ [Reiseziel, Mitte z (x ist überall 0), Modelle, kleinster Fleck in Feldern – Pfosten und Halme bleiben draußen]
ZONES = {
    'moor': ['moor', -900, r'^zone_moor$', 8],
    'hang': ['hang', -1800, r'^zone_hang19$', 8],
    'bucht': ['bucht', -1500, r'^zone_bucht19$', 8],
    'tropic': ['tropic', 300, r'^(haengematte|haengematte_net|tikifackel|sandburg|surfbrett)$', 1],
    'reef': ['reef', 1200, r'^zone_reef$', 8],
    'wreck': ['wreck', 1500, r'^zone_wreck(_ship)?$', 8],
    'volcano': ['volcano', 3200, r'^zone_volcano(30)?$', 8],
}
INIT = ("localStorage.setItem('kh.settings', JSON.stringify({quality:'low',sound:0,music:0,fullscreen:false}));"
        "localStorage.setItem('kh.profile', JSON.stringify({name:'Maske'}));localStorage.setItem('ki.tutorial','true');localStorage.setItem('ki.buildTip','true');localStorage.setItem('ki.pickTip','true');")
MEASURE = """async ([id, names, oz]) => {
  const w = window.__game.world, THREE = await import('/vendor/three.module.min.js'), { AREAS } = await import('/src/areas.js');
  const A = AREAS[id] || { x: 0, z: oz, w: 60, d: 60 }, re = new RegExp(names), st = 0.2, LO = 0.45, HI = 1.1, cells = new Set(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const named = o => { for (let p = o; p; p = p.parent) if (p.name) return re.test(p.name); return false; };
  const mark = (x, y, z) => { if (y < LO || y > HI) return; const lx = x - A.x, lz = z - A.z; if (Math.abs(lx) > A.w + 0.4 || Math.abs(lz) > A.d + 0.4) return; cells.add(Math.round(lx / st) + ',' + Math.round(lz / st)); };
  w.scene.updateMatrixWorld(true);
  w.scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.visible || !o.geometry?.attributes?.position || !named(o)) return;
    const g = o.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count;
    for (let t = 0; t < n; t += 3) {
      a.fromBufferAttribute(p, ix ? ix.getX(t) : t).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(p, ix ? ix.getX(t + 1) : t + 1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(p, ix ? ix.getX(t + 2) : t + 2).applyMatrix4(o.matrixWorld);
      if (Math.max(a.y, b.y, c.y) < LO || Math.min(a.y, b.y, c.y) > HI) continue;
      const k = Math.min(200, Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / (st * 0.5))));
      for (let i = 0; i <= k; i++) for (let j = 0; j <= k - i; j++) { const u = i / k, v = j / k, q = 1 - u - v; mark(a.x * q + b.x * u + c.x * v, a.y * q + b.y * u + c.y * v, a.z * q + b.z * u + c.z * v); }
    }
  });
  return [...cells].map(s => s.split(',').map(Number));
}"""

def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv.server_address[1]

def blobs(cells, least):  # nur zusammenhängende Flecken ab `least` Feldern
    left, out = {(i, j) for i, j in cells}, []
    while left:
        todo, blob = [left.pop()], []
        while todo:
            i, j = todo.pop(); blob.append([i, j])
            for n in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if n in left: left.remove(n); todo.append(n)
        if len(blob) >= least: out += blob
    return out

def runs(cells):  # [[i, j], …] ➜ Zeilen [j, i0, i1]
    rows = {}
    for i, j in cells: rows.setdefault(j, []).append(i)
    out = []
    for j in sorted(rows):
        xs = sorted(rows[j]); a = p = xs[0]
        for x in xs[1:] + [None]:
            if x is not None and x == p + 1: p = x; continue
            out.append([j, a, p]); a = p = x
    return out

async def main():
    port = serve()
    async with async_playwright() as p:
        exe = next((c for c in (os.environ.get('CHROME'), '/usr/bin/google-chrome', '/usr/bin/chromium') if c and os.path.exists(c)), None)
        b = await p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
        c = await b.new_context(viewport={'width': 1000, 'height': 700})
        await c.add_init_script(INIT)
        pg = await c.new_page(); pg.set_default_timeout(120000)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(f'http://127.0.0.1:{port}/index.html?relay=0')
        await pg.click('[data-go=farms]'); await pg.click('#newbtn')
        await pg.wait_for_function('window.__game.G?.ready', timeout=90000)
        await pg.wait_for_timeout(1500)
        mask = {}
        for area in ('wald', 'wiese', 'hoehle'):
            await pg.evaluate(f'window.__game.travel({json.dumps(area)})')
            await pg.wait_for_timeout(3000)
            mask[area] = runs(await pg.evaluate(MEASURE, [area, NAMES, 0]))
            print(area, sum(r[2] - r[1] + 1 for r in mask[area]), 'Felder,', len(mask[area]), 'Zeilenstücke')
        for zone, (go, oz, names, least) in ZONES.items():
            await pg.evaluate(f'window.__game.travel({json.dumps(go)})')
            await pg.wait_for_timeout(3500)
            mask[zone] = runs(blobs(await pg.evaluate(MEASURE, [zone, names, oz]), least))
            print(zone, sum(r[2] - r[1] + 1 for r in mask[zone]), 'Felder,', len(mask[zone]), 'Zeilenstücke')
            if not mask[zone]: raise SystemExit(f'{zone}: nichts gemessen – wird der Ort gebaut?')
        await b.close()
    if errs: raise SystemExit('Seitenfehler: ' + '; '.join(errs[:3]))
    with open(os.path.join(ROOT, 'src', 'areas-mask.js'), 'w', encoding='utf-8') as f:
        f.write('// Erzeugt von tools/area-mask.py (misst die echte Deko der Gebiete aus) – nicht von Hand ändern, sondern neu erzeugen.\n')
        f.write('// Je Ort die Felder (0,2 m, um die Mitte des Orts), auf denen feste Deko auf Körperhöhe steht: [Zeile z, von x, bis x].\n')
        f.write('export const MASK_STEP = 0.2;\nexport const AREA_MASK = {\n')
        for area, rs in mask.items(): f.write(f"  {area}: {json.dumps(rs, separators=(',', ':'))},\n")
        f.write('};\n')

asyncio.run(main())
