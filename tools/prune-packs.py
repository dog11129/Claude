# Modell-Pakete (assets/models/*.glb) aufräumen, ohne neu zu komprimieren: entfernt Modelle, die ein späteres Paket aus
# packs.json ersetzt (das Spiel nimmt immer das letzte gleichnamige), und Modelle aus der Liste DEAD, die der Code nicht
# mehr baut. Die übrigen Daten (Draco-Blöcke) werden byteweise übernommen.  Aufruf: python3 tools/prune-packs.py [--dry]
import json, struct, sys, os

DIR = os.path.join(os.path.dirname(__file__), '..', 'assets', 'models')
DEAD = {'world2': {'zone13_brook', 'zone13_path_hoehle', 'zone13_path_wald', 'zone13_path_wiese',  # seit „Bänder statt Scheiben“ nicht mehr gebaut
                   'gate_wald', 'gate_wald_open', 'gate_wiese', 'gate_wiese_open', 'gate_hoehle', 'gate_hoehle_open'},  # seit Inselleben 41: neue Tore (gate41_*)
        'furniture2': {'pilztisch.002'}}  # Blender-Doppel, nie abgefragt


def read(f):
    b = open(os.path.join(DIR, f + '.glb'), 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    o = 20 + n
    bn = struct.unpack('<I', b[o:o + 4])[0] if o < len(b) else 0
    return j, b[o + 8:o + 8 + bn]


def roots(j):
    return [j['nodes'][i]['name'] for i in j['scenes'][j.get('scene', 0)]['nodes']]


def prune(j, binary, drop):
    sc = j['scenes'][j.get('scene', 0)]
    keep_roots = [i for i in sc['nodes'] if j['nodes'][i]['name'] not in drop]
    nodes, st = set(), list(keep_roots)
    while st:
        i = st.pop()
        if i in nodes: continue
        nodes.add(i); st += j['nodes'][i].get('children', [])
    anims = [a for a in j.get('animations', []) if all(c['target'].get('node') in nodes for c in a['channels'])]
    meshes = sorted({j['nodes'][i]['mesh'] for i in nodes if 'mesh' in j['nodes'][i]})
    acc, mats, views = set(), set(), set()
    for m in meshes:
        for p in j['meshes'][m]['primitives']:
            acc |= set(p['attributes'].values())
            if 'indices' in p: acc.add(p['indices'])
            if 'material' in p: mats.add(p['material'])
            for t in p.get('targets', []): acc |= set(t.values())
            d = p.get('extensions', {}).get('KHR_draco_mesh_compression')
            if d: views.add(d['bufferView'])
    for a in anims:
        for s in a['samplers']: acc |= {s['input'], s['output']}
    for i in acc:
        if 'bufferView' in j['accessors'][i]: views.add(j['accessors'][i]['bufferView'])
    assert not j.get('images') and not j.get('skins'), 'Bilder/Skins werden nicht unterstützt'
    remap = lambda keep: {old: new for new, old in enumerate(sorted(keep))}
    rn, rm, ra, rmat, rv = remap(nodes), remap(meshes), remap(acc), remap(mats), remap(views)
    out = bytearray(); bviews = []
    for old in sorted(views):
        v = dict(j['bufferViews'][old]); data = binary[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
        while len(out) % 4: out.append(0)
        v['byteOffset'] = len(out); v['buffer'] = 0; out += data; bviews.append(v)
    while len(out) % 4: out.append(0)
    J = dict(j)
    J['nodes'] = []
    for old in sorted(nodes):
        n = dict(j['nodes'][old])
        if 'children' in n: n['children'] = [rn[c] for c in n['children']]
        if 'mesh' in n: n['mesh'] = rm[n['mesh']]
        J['nodes'].append(n)
    J['meshes'] = []
    for old in meshes:
        m = json.loads(json.dumps(j['meshes'][old]))
        for p in m['primitives']:
            p['attributes'] = {k: ra[v] for k, v in p['attributes'].items()}
            if 'indices' in p: p['indices'] = ra[p['indices']]
            if 'material' in p: p['material'] = rmat[p['material']]
            if 'targets' in p: p['targets'] = [{k: ra[v] for k, v in t.items()} for t in p['targets']]
            d = p.get('extensions', {}).get('KHR_draco_mesh_compression')
            if d: d['bufferView'] = rv[d['bufferView']]
        J['meshes'].append(m)
    J['accessors'] = []
    for old in sorted(acc):
        a = dict(j['accessors'][old])
        if 'bufferView' in a: a['bufferView'] = rv[a['bufferView']]
        J['accessors'].append(a)
    if 'materials' in j: J['materials'] = [j['materials'][i] for i in sorted(mats)]
    J['bufferViews'] = bviews
    J['buffers'] = [{'byteLength': len(out)}]
    if anims:
        J['animations'] = []
        for a in anims:
            a = json.loads(json.dumps(a))
            for c in a['channels']: c['target']['node'] = rn[c['target']['node']]
            for s in a['samplers']: s['input'], s['output'] = ra[s['input']], ra[s['output']]
            J['animations'].append(a)
    else: J.pop('animations', None)
    J['scenes'] = [dict(sc, nodes=[rn[i] for i in keep_roots])]; J['scene'] = 0
    return J, bytes(out)


def write(f, j, binary):
    js = json.dumps(j, separators=(',', ':')).encode()
    js += b' ' * ((4 - len(js) % 4) % 4)
    total = 12 + 8 + len(js) + 8 + len(binary)
    with open(os.path.join(DIR, f + '.glb'), 'wb') as o:
        o.write(struct.pack('<III', 0x46546C67, 2, total))
        o.write(struct.pack('<II', len(js), 0x4E4F534A)); o.write(js)
        o.write(struct.pack('<II', len(binary), 0x004E4942)); o.write(binary)


packs = json.load(open(os.path.join(DIR, 'packs.json')))
data = {p: read(p) for p in packs}
saved = 0
for k, p in enumerate(packs):
    later = {n for q in packs[k + 1:] for n in roots(data[q][0])}
    drop = {n for n in roots(data[p][0]) if n in later or n in DEAD.get(p, ())}
    if not drop: continue
    j, b = prune(*data[p], drop)
    before = os.path.getsize(os.path.join(DIR, p + '.glb'))
    print(f'{p}: {len(drop)} Modelle raus ({", ".join(sorted(drop)[:6])}{" …" if len(drop) > 6 else ""})')
    if '--dry' not in sys.argv:
        write(p, j, b); saved += before - os.path.getsize(os.path.join(DIR, p + '.glb'))
print(f'gespart: {saved // 1024} KB')
