# Kachelbare Zimmer-Texturen, Teil 3 (wie textures2.py): die Tapeten und Böden aus dem Farbenladen (Inselleben 22/23).
# Tapeten: Kirschblüten, Rosé-Damast, Meerjungfrau (Schuppen), Efeu-Ranken, Goldstuck (2 breit × 2,4 hoch, wiederholt nach links/rechts).
# Böden: Fischgrät-Parkett, Weißer Marmor, Mosaik (2×2 Felder, wiederholt in beide Richtungen).
# Läuft nach kit.py; Ergebnis: OUT/tex/*.png, danach als WebP nach assets/tex/ und aus NO_TEX (src/furni-data.js) austragen.
try:
    clear()
    rnd = random.Random(23)
    TEX = os.path.join(OUT, 'tex'); os.makedirs(TEX, exist_ok=True)
    sc = bpy.context.scene
    for n in ('K_Ground', 'K_Path', 'K_AOGround'):
        if bpy.data.objects.get(n): bpy.data.objects[n].hide_render = True
    cam = bpy.data.objects.get('K_TexCam')
    if not cam:
        cam = bpy.data.objects.new('K_TexCam', bpy.data.cameras.new('K_TexCam')); collection('KStage').objects.link(cam)
    cam.data.type = 'ORTHO'
    sun = bpy.data.objects.get('K_Sun')
    if not sun:
        sun = bpy.data.objects.new('K_Sun', bpy.data.lights.new('K_Sun', 'SUN')); collection('KStage').objects.link(sun)
    w = sc.world or bpy.data.worlds.new('World'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes.get('Background')
    for eng in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE'):
        try: sc.render.engine = eng; break
        except Exception: pass
    sc.render.film_transparent = False
    try: sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0
    except Exception: pass
    TAU_ = 2 * PI
    H = 2.4  # Tapete: 2 breit × Raumhöhe

    def light(world, energy, rot):
        bg.inputs['Color'].default_value = (1, 1, 1, 1); bg.inputs['Strength'].default_value = world
        sun.data.energy = energy; sun.data.angle = math.radians(20); sun.data.color = (1, 1, 1); sun.rotation_euler = rot

    def shoot(name, center, size, res, view='top'):
        sc.camera = cam; cam.data.ortho_scale = max(size)
        if view == 'top':
            cam.location = (center[0], center[1], 5); cam.rotation_euler = (0, 0, 0)
        else:
            cam.location = (center[0], -5, center[1]); cam.rotation_euler = (PI / 2, 0, 0)
        sc.render.resolution_x, sc.render.resolution_y = res
        sc.render.filepath = os.path.join(TEX, name + '.png')
        bpy.ops.render.render(write_still=True)
        clear()
        return name

    def wrap(fn, x, y, px=2.0, py=2.0, m=0.35, wy=True):  # Motiv an den Rändern wiederholen, damit die Kachel nahtlos ist
        for dx in (-px, 0, px):
            for dy in ((-py, 0, py) if wy else (0,)):
                X, Y = x + dx, y + dy
                if -m <= X <= px + m and (not wy or -m <= Y <= py + m): fn(X, Y)

    def wall(name, base):  # Tapetengrund (Vorderseite zeigt zur Kamera bei -Y)
        m = Model('t_' + name); m.box(2.8, 0.02, H + 0.6, base, 1, 0.01, H / 2, r=0.002); return m

    def disc(m, r, c, X, Y, d=0.0, sx=1.0, sz=1.0, rot=0.0, seg=16):  # flache Scheibe an der Wand (d = Abstand nach vorn)
        m.ball(r, c, X, -0.004 - d, Y, sx=sx, sy=0.18, sz=sz, ry=rot, seg=seg)

    outs = []
    # ---------- Tapeten ----------
    light(0.62, 1.25, (PI / 2, 0, 0))

    # Kirschblüten: schräge Zweige mit fünfblättrigen Blüten und Knospen, im Versatz
    m = wall('kirschbluete', 0xFFF2F6)
    def blossom(X, Y, s, c):
        for k in range(5):
            a = k * TAU_ / 5 + 0.3
            disc(m, 0.034 * s, c, X + math.cos(a) * 0.036 * s, Y + math.sin(a) * 0.036 * s, 0.004, sx=1.1, sz=0.9, rot=-a)
        disc(m, 0.016 * s, 0xFFE38A, X, Y, 0.012, seg=10)
    def branch(X, Y):
        pts = [(X, Y), (X + 0.22, Y + 0.16), (X + 0.42, Y + 0.2), (X + 0.6, Y + 0.34)]
        for (ax, ay), (bx, by) in zip(pts, pts[1:]): m.stick((ax, -0.006, ay), (bx, -0.006, by), 0.012, 0x9B6A55, 0.009, seg=8)
        m.stick((X + 0.22, -0.006, Y + 0.16), (X + 0.3, -0.006, Y + 0.02), 0.008, 0x9B6A55, 0.005, seg=6)
        for i, (bx, by) in enumerate([(X + 0.08, Y + 0.1), (X + 0.24, Y + 0.24), (X + 0.33, Y + 0.0), (X + 0.47, Y + 0.13), (X + 0.6, Y + 0.38)]):
            blossom(bx, by, 0.85 + (i % 3) * 0.12, 0xFFB7CC if i % 2 else 0xFFCFDC)
        for bx, by in [(X + 0.52, Y + 0.3), (X + 0.15, Y + 0.17)]: disc(m, 0.018, 0xFF8FB0, bx, by, 0.006, sz=1.3)
    for j in range(4):
        for i in range(2):
            X, Y = 0.05 + i * 1.0 + (j % 2) * 0.5, 0.15 + j * 0.6
            wrap(lambda X_, Y_: branch(X_, Y_), X, Y, py=H, wy=False, m=0.7)
            wrap(lambda X_, Y_: disc(m, 0.022, 0xFFCFDC, X_, Y_, 0.003, seg=10), (X + 0.78) % 2, Y + 0.42, py=H, wy=False)
    m.build(); outs.append(shoot('wall_kirschbluete', (1, H / 2), (2, H), (512, 614), view='front'))

    # Rosé-Damast: Ton-in-Ton-Ornamente (Mittelblüte, Ranken, Tropfen) in versetzten Reihen auf zarten Streifen
    m = wall('damast', 0xF9ECE4)
    D1, D2 = 0xE6C1B2, 0xD9A896
    def damask(X, Y):  # klassisch: Mitteltropfen, Dreiblatt-Krone, Akanthusblätter nach außen, kleine Schnörkel, Tropfen unten
        disc(m, 0.05, D2, X, Y, 0.004, sz=1.7)
        disc(m, 0.022, D1, X, Y + 0.01, 0.01, sz=1.6)
        disc(m, 0.03, D2, X, Y + 0.15, 0.004, sx=0.8, sz=1.6)
        for k in (-1, 1):
            disc(m, 0.026, D2, X + k * 0.045, Y + 0.13, 0.004, sx=0.7, sz=1.5, rot=k * 0.7)
            disc(m, 0.075, D1, X + k * 0.1, Y + 0.02, 0.002, sx=0.38, sz=1.5, rot=k * 0.55)
            disc(m, 0.05, D1, X + k * 0.13, Y - 0.1, 0.002, sx=0.4, sz=1.2, rot=-k * 0.9)
            m.torus(0.035, 0.008, D2, X + k * 0.06, -0.008, Y - 0.16, seg=12, tseg=6, arc=PI * 1.4, rx=PI / 2, ry=(PI * 0.2 if k > 0 else PI * 0.4), rz=0)
            disc(m, 0.012, D2, X + k * 0.18, Y + 0.12, 0.004, seg=8)
        disc(m, 0.022, D2, X, Y - 0.22, 0.004, sz=1.4)
        disc(m, 0.012, D2, X, Y + 0.25, 0.004, seg=8)
    for i in range(10):
        wrap(lambda X_, Y_: m.box(0.012, 0.01, H + 0.2, 0xF3E0D6, X_, -0.003, Y_, r=0.004), 0.1 + i * 0.2, H / 2, py=H, wy=False)
    for j in range(4):
        for i in range(2):
            wrap(lambda X_, Y_: damask(X_, Y_), 0.5 + i * 1.0 + (j % 2) * 0.5, 0.32 + j * 0.6, py=H, wy=False)
    m.build(); outs.append(shoot('wall_damast', (1, H / 2), (2, H), (512, 614), view='front'))

    # Meerjungfrau: Schuppen in Reihen, Mint und Türkis mit hellem Rand
    m = wall('schuppen', 0xDFF4F0)
    R0, rows = 0.125, 13
    for j in range(rows + 1):
        Y = H + 0.1 - j * (H / rows) * 1.0
        for i in range(9):
            X = i * 0.25 + (j % 2) * 0.125
            c = [0x8FD0C4, 0xA8DCD2, 0x7CC2BC, 0xB7E6DC][(i * 3 + j * 2) % 4]
            d = (rows + 1 - j) * 0.004  # obere Reihe liegt vorn: von jeder Schuppe sieht man den unteren Bogen
            wrap(lambda X_, Y_, c=c, d=d: (m.cyl(R0, R0, 0.01, 0xEFFAF7, X_, -0.006 - d, Y_, seg=24, rx=PI / 2),
                                           m.cyl(R0 - 0.016, R0 - 0.016, 0.01, c, X_, -0.008 - d, Y_ + 0.008, seg=24, rx=PI / 2)), X, Y, py=H, wy=False)
    m.build(); outs.append(shoot('wall_schuppen', (1, H / 2), (2, H), (512, 614), view='front'))

    # Efeu-Ranken: senkrechte, leicht geschwungene Ranken mit dreilappigen Blättern zu beiden Seiten
    m = wall('efeu', 0xF2F6EA)
    LEAF = [0x5FAE7A, 0x4F9A68, 0x76BF8C]
    def ivy_leaf(X, Y, s, c, a):
        for k, (dx, dy, rr) in enumerate([(0, 0.035, 0.032), (-0.03, 0.0, 0.026), (0.03, 0.0, 0.026)]):
            ca, sa = math.cos(a), math.sin(a)
            disc(m, rr * s, c, X + (dx * ca - dy * sa) * s, Y + (dx * sa + dy * ca) * s, 0.004 + k * 0.001)
        m.stick((X, -0.009, Y), (X + math.cos(a) * 0.035 * s, -0.009, Y + math.sin(a) * 0.035 * s), 0.003, shade(c, -0.3), seg=4)
    for i in range(4):
        X0 = 0.25 + i * 0.5
        pts = [(X0 + math.sin(t * 2.6 + i) * 0.06, t) for t in [k * 0.2 for k in range(14)]]
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            wrap(lambda X_, Y_, ax=ax, ay=ay, bx=bx, by=by: m.stick((X_, -0.005, ay), (X_ + bx - ax, -0.005, by), 0.007, 0x7A8F4A, seg=6), ax, 0, py=H, wy=False)
        for k, (ax, ay) in enumerate(pts[:-1]):
            side = 1 if (k + i) % 2 else -1
            wrap(lambda X_, Y_, k=k, side=side, ay=ay: ivy_leaf(X_ + side * 0.06, ay + 0.05, 1.1 + 0.25 * ((k * 7 + i) % 3) / 2, LEAF[(k + i) % 3], PI / 2 - side * 0.7), ax, 0, py=H, wy=False)
    m.build(); outs.append(shoot('wall_efeu', (1, H / 2), (2, H), (512, 614), view='front'))

    # Goldstuck: Kassetten mit goldenen Leisten, Rosetten an den Ecken, Brüstungsleiste und Sockel
    m = wall('goldstuck', 0xFBF3E2)
    GOLD, GOLDL = 0xD9B056, 0xEFD48C
    def frame(X0, Y0, X1, Y1, t=0.022):
        for (ax, ay, bx, by) in [(X0, Y0, X1, Y0), (X0, Y1, X1, Y1)]: m.box(bx - ax + t, 0.016, t, GOLD, (ax + bx) / 2, -0.008, ay, r=0.008)
        for (ax, ay, bx, by) in [(X0, Y0, X0, Y1), (X1, Y0, X1, Y1)]: m.box(t, 0.016, by - ay + t, GOLD, ax, -0.008, (ay + by) / 2, r=0.008)
        for X, Y in [(X0, Y0), (X1, Y0), (X0, Y1), (X1, Y1)]:
            disc(m, 0.03, GOLDL, X, Y, 0.012, seg=12); disc(m, 0.012, GOLD, X, Y, 0.02, seg=8)
    for i in range(2):
        X = i * 1.0 + 0.5
        m.box(0.86, 0.006, 1.22, 0xFFF8EC, X, -0.004, 1.63, r=0.003)
        frame(X - 0.38, 1.05, X + 0.38, 2.2)
        frame(X - 0.38, 0.18, X + 0.38, 0.78)
        disc(m, 0.07, GOLDL, X, 1.62, 0.006, sz=1.2); disc(m, 0.035, GOLD, X, 1.62, 0.014, sz=1.2)
        for k in (-1, 1): disc(m, 0.04, GOLDL, X + k * 0.07, 1.62, 0.004, sx=1.4, sz=0.5, rot=k * 0.4)
    for Y, h in [(0.92, 0.04), (0.06, 0.11), (2.34, 0.05)]:
        m.box(2.8, 0.02, h, GOLD if h < 0.1 else 0xF3E4C4, 1, -0.01, Y, r=0.01)
    m.build(); outs.append(shoot('wall_goldstuck', (1, H / 2), (2, H), (512, 614), view='front'))

    # ---------- Böden ----------
    light(0.62, 1.25, (0, 0, 0))

    # Fischgrät-Parkett: schräge Dielen im Zickzack (vier Bahnen auf 2 Feldern), jede Diele etwas anders getönt
    m = Model('t_fischgraet'); m.box(2.8, 2.8, 0.02, shade(0xBF8752, -0.35), 1, 1, -0.02, r=0.002)
    COL, step = 0.5, 2 / 14
    Wd, Lp = step / math.sqrt(2) - 0.008, COL / 2 * math.sqrt(2) + 0.02
    for c in range(5):
        x = c * COL
        for r in range(16):
            y = r * step - step
            for k in (-1, 1):
                col_ = shade(0xD9A46C if (r + c + (k > 0)) % 2 else 0xC99560, (rnd.random() - 0.5) * 0.1)
                m.box(Lp, Wd, 0.04 + (0.002 if k > 0 else 0), col_, x + k * COL / 4, y, 0, r=0.008, rz=-k * PI / 4)
    m.build(); outs.append(shoot('floor_fischgraet', (1, 1), (2, 2), (512, 512)))

    # Weißer Marmor: Platten (4×4) mit feinen grauen Adern, kleine graue Rauten an den Ecken
    m = Model('t_marmor'); m.box(2.8, 2.8, 0.02, 0xB8AEA4, 1, 1, -0.02, r=0.002)
    for i in range(5):
        for j in range(5):
            X, Y = i * 0.5 - 0.25, j * 0.5 - 0.25
            m.box(0.49, 0.49, 0.04, shade(0xF2EFEA, (rnd.random() - 0.5) * 0.05), X, Y, 0, r=0.01)
            x, y, a = X + (rnd.random() - 0.5) * 0.3, Y - 0.22, PI / 2 + (rnd.random() - 0.5) * 1.2
            for k in range(7):
                nx, ny = x + math.cos(a) * 0.07, y + math.sin(a) * 0.07
                if abs(nx - X) > 0.235 or abs(ny - Y) > 0.235: break
                m.stick((x, y, 0.021), (nx, ny, 0.021), 0.0035 - k * 0.0003, 0xC9C0B6 if k % 3 else 0xB5ABA0, seg=5)
                if rnd.random() < 0.3:
                    b = a + (rnd.random() - 0.5) * 1.6
                    m.stick((nx, ny, 0.021), (nx + math.cos(b) * 0.05, ny + math.sin(b) * 0.05, 0.021), 0.002, 0xD3CBC2, seg=4)
                x, y, a = nx, ny, a + (rnd.random() - 0.5) * 0.9
    for i in range(6):
        for j in range(6):
            m.box(0.07, 0.07, 0.045, 0x9E948A, i * 0.5 - 0.5, j * 0.5 - 0.5, 0.002, r=0.008, rz=PI / 4)
    m.build(); outs.append(shoot('floor_marmor', (1, 1), (2, 2), (512, 512)))

    # Mosaik: kleine Steinchen, je Feld eine Blüten-Rosette in Blau, Türkis und Rosa auf Creme
    m = Model('t_mosaik'); m.box(2.8, 2.8, 0.02, 0xD8CFC2, 1, 1, -0.02, r=0.002)
    N = 32; S = 2 / N
    for i in range(-1, N + 1):
        for j in range(-1, N + 1):
            X, Y = i * S + S / 2, j * S + S / 2
            u, v = (X % 1) - 0.5, (Y % 1) - 0.5
            r, a = math.hypot(u, v), math.atan2(v, u)
            petal = 0.21 + 0.09 * math.cos(a * 8)
            if r < 0.07: c = 0xFFD95C
            elif r < petal - 0.05: c = 0x6CC4FF
            elif r < petal: c = 0x4F9ADF
            elif 0.38 < r < 0.44: c = 0x8FD4C8
            elif r > 0.62: c = 0xFF9AB8
            else: c = 0xF4ECE0
            m.box(S - 0.008, S - 0.008, 0.04, shade(c, (rnd.random() - 0.5) * 0.08), X, Y, 0, r=0.005)
    m.build(); outs.append(shoot('floor_mosaik', (1, 1), (2, 2), (512, 512)))

    result = {'ok': True, 'textures': outs, 'dir': TEX}
    log(result)
except Exception:
    result = {'ok': False, 'error': traceback.format_exc()}
    log(result)
