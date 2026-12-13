# Blender-Icons ohne Grafikkarte (Blender als Python-Modul, siehe blender-run.py): im selben Prozess braucht jedes Bild
# nach dem ersten rund 24 s statt 3 s. Deshalb bekommt hier jedes Icon einen eigenen Prozess, der nur sein Modell lädt.
#   bvenv/bin/python tools/icons-cloud.py <Ordner mit unkomprimierten .glb> <Ausgabeordner> <ids.json>
# Danach wie immer: python3 tools/import-icons.py --rand <Ausgabeordner>. Schon gerenderte Icons werden übersprungen.
import sys, os, json, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
packs, out, ids = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), json.load(open(sys.argv[3]))
plan = os.path.join(ROOT, 'art', 'remaster', 'plan.json')
model = {i['id']: i['m'] for i in json.load(open(plan, encoding='utf-8'))['icons']}
run = lambda script, args: subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'blender-run.py'), script, json.dumps(args)], capture_output=True, text=True)
split = os.path.join(out, 'split')
if not os.path.isdir(split): print(run('icons_split.py', {'OUT': split, 'PACKDIR': packs}).stdout[-200:])

def one(i):
    if os.path.exists(os.path.join(out, i + '.png')): return
    with tempfile.TemporaryDirectory() as d:
        os.symlink(os.path.join(split, model[i] + '.glb'), os.path.join(d, 'm.glb'))
        run('icons2.py', {'OUT': d, 'PLAN': plan, 'PACKDIR': d, 'ICONDIR': out, 'ONLY': [i]})

with ThreadPoolExecutor(os.cpu_count() or 2) as ex: list(ex.map(one, ids))
print('fehlt:', [i for i in ids if not os.path.exists(os.path.join(out, i + '.png'))])
