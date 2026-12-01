# Blender-Skripte ohne Blender-Programm laufen lassen (Blender als Python-Modul, z. B. in der Cloud):
#   python3 -m venv bvenv && bvenv/bin/pip install bpy==5.3.0          (bpy 5.3 braucht Python 3.13)
#   bvenv/bin/python tools/blender-run.py remaster.py '{"OUT": "/tmp/k3d", "PLAN": "art/remaster/plan.json", "SUFFIX": "3"}'
# Lädt blender/kit.py (OUT wird auf den angegebenen Ordner gesetzt), setzt die übrigen Werte als Variablen und führt dann
# die genannten Skripte aus blender/ (mit Komma getrennt) im selben Namensraum aus – wie in Blenders Python-Konsole.
# Hinweise: Das Python-Modul kann kein Draco – danach `npx @gltf-transform/cli draco ein.glb aus.glb --quantize-position 12
# --quantize-normal 8 --quantize-color 8`. Eevee (icons2.py) braucht ohne Grafikkarte Mesa: apt-get install libegl1 libgl1-mesa-dri.
import sys, json, os
import bpy

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'blender')
g = {'__name__': '__main__'}
extra = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
src = open(os.path.join(HERE, 'kit.py'), encoding='utf-8').read()
start = src.index('OUT = r"'); end = src.index('\n', start)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)  # leere Szene wie in Blender nach „Alles löschen“ (ohne Standardwürfel und -licht)
exec(compile(src[:start] + 'OUT = %r' % os.path.abspath(extra.pop('OUT')) + src[end:], 'kit.py', 'exec'), g)
g.update(extra)
for s in sys.argv[1].split(','):
    exec(compile(open(os.path.join(HERE, s), encoding='utf-8').read(), s, 'exec'), g)
print(json.dumps(g.get('result'), default=str)[:3000])
