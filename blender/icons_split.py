# Modell-Pakete in einzelne Dateien zerlegen – für tools/icons-cloud.py (ein Blender-Prozess je Icon).
# Läuft nach kit.py. Vorher setzen: PACKDIR (Ordner mit unkomprimierten .glb). Ergebnis: OUT/<modell>.glb
os.makedirs(OUT, exist_ok=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
for f in sorted(os.listdir(PACKDIR)):
    if f.endswith('.glb'): bpy.ops.import_scene.gltf(filepath=os.path.join(PACKDIR, f))
roots = [o for o in bpy.data.objects if o.parent is None]
for r in roots:
    bpy.ops.object.select_all(action='DESELECT')
    for o in [r] + list(r.children_recursive): o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, r.name + '.glb'), export_format='GLB', use_selection=True, export_yup=True, export_normals=True,
                              export_texcoords=False, export_animations=False, export_materials='NONE', export_vertex_color='ACTIVE')
result = {'ok': True, 'models': len(roots)}
