"""Renders the backgrounds of the looks.

blender -b --factory-startup -P scripts/looks/render.py -- <assets> <out> <draft|final> [scene ...]

plate, enamel and red are whole-frame surfaces: a panel or button of any size shows the part of them behind it.
<assets>: Poly Haven downloads (CC0), one folder per model or material, <name>.hdr for lighting.
"""
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from lib import *  # noqa: E402,F403

AMBER = (1.0, 0.42, 0.06)
WARM = (1.0, 0.62, 0.32)
COOL = (0.55, 0.75, 1.0)


def lights():
    world('machine_shop_01', 0.14, 40)
    lamp('Key', 1900, -250, -0.95, (1250, 420), 34, WARM, 0.3)
    lamp('Left', 200, -400, -0.9, (400, 500), 20, COOL, 0.5)
    lamp('Fill', 500, 1200, -1.6, (900, 600), 6, COOL, 1.2)


def wall():
    camera()
    lights()
    steel = scanned('Wall plate', 'metal_plate_02', 1.1, grey=0.6, bright=0.55, rough=1.0, bump=1.4, wear=0.5, grime=0.6)
    edges = [0, 756, 1450, 1920]
    for a, b in zip(edges, edges[1:]):
        prism('Plate', rect(a + 3 - 40 * (a == 0), -40, b - a - 6 + 40 * (b == 1920) + 40 * (a == 0), 1160), 0, 0.05, steel, 0.006)


def caged_lamp(px, py, power=5):
    model('industrial_wall_lamp', at(px, py, 0), 0.6, rotation=(0, math.radians(90), 0))
    lamp('Bulb', px, py + 30, -0.22, (px, py + 420, 0), power, WARM, 0.1)


def quiet():
    """Behind screens full of content."""
    wall()
    caged_lamp(1700, 128, 3)


def room(music=True):
    wall()
    caged_lamp(1150, 84)
    rust = scanned('Shelf', 'rusty_metal_04', 0.6, grey=0.45, bright=0.6, metal=0.6, wear=0.8, grime=0.8)
    bolt = plain('Bolt', (0.25, 0.23, 0.21), 0.4, 1.0)
    # The mark in blackened steel, lit from behind.
    black = scanned('Blackened steel', 'rusty_metal_04', 0.7, grey=0.9, bright=0.36, metal=0.9, rough=0.9, bump=1.2, wear=1.0, grime=0.6)
    shape('Mark', logo_polys(0.39), black, 0.022, 0.006).location = at(1150, 356, -0.06)
    shape('Halo', logo_polys(0.378), glow('Halo', AMBER, 12), 0.003, 0).location = at(1150, 356, -0.022)
    prism('Shelf', rect(800, 884, 1300, 26), -0.30, 0.0, rust, 0.004)
    prism('Shelf lip', rect(800, 884, 1300, 40), -0.305, -0.296, rust, 0.003)
    _, parts = model('television_02', at(1010, 884, -0.16), 0.80, 6)
    tv_screen(parts, picture('Broadcast', ART / 'missions/sp_radio_tower.png', 1.4, 45, 0.6, (0.9, 1.0, 0.95), 1.2))
    names = ['', '_dial', '_speaker', '_microphone', '_microphone_plug', '_cables']
    model('vintage_radio_transceiver', at(1440, 884, -0.16), 1.0, -8, [f'vintage_radio_transceiver{n}' for n in names])
    model('power_box_01', at(1690, 400, -0.05), 0.80)
    for dx in (-0.05, 0.03):
        model('modular_electric_cables', at(1690 + dx * 1000 - 100, 884, 0), 1.35, only=['cable_straight_medium'])
        model('modular_electric_cables', at(1690 + dx * 1000 - 100, 205, 0), 1.35, only=['cable_straight_medium'])
    lamp('Controls light', 1500, 1500, -0.7, (1570, 1000, 0), 7, WARM, 0.3)
    # Working controls: music, volume, quit.
    paint = scanned('Control plate', 'green_metal_rust', 0.9, tint=(1.0, 0.93, 0.86), grey=1, bright=0.75, metal=0.0, rough=1.1, wear=1.0, grime=1.0)
    chrome = plain('Chrome', (0.6, 0.58, 0.55), 0.2, 1.0)
    rubber = plain('Bakelite', (0.012, 0.011, 0.01), 0.35, 0.0, 0.3)
    print_ = plain('Printed label', (0.62, 0.57, 0.47), 0.6)
    controls = prism('Controls', rect(1290, 942, 560, 118), -0.012, 0.0, paint, 0.004)
    for x in (1308, 1832):
        for y in (960, 1042):
            screw(x, y, -0.012, bolt, 0.007, random.random())
    lift = Vector((0, -0.012, 0))
    before = set(bpy.data.objects)
    toggle(1370, 988, music, chrome, bolt)
    knob(1520, 1001, rubber, print_, chrome, 0.62, pointer=False)
    text('MUSIC', 1370, 1045, 10, print_, align='CENTER')
    text('VOLUME', 1604, 1045, 10, print_, align='CENTER')
    hole(controls, rect(1653, 965, 154, 72))
    prism('Quit', rect(1658, 970, 144, 62), -0.012, 0.004, red(), 0.006, 4)
    text('QUIT', 1730, 1010, 18, print_, -0.0135, 'CENTER')
    for o in set(bpy.data.objects) - before:
        if o.parent is None:
            o.location += lift


def enamel_paint():
    return scanned('Enamel', 'green_metal_rust', 2.1, tint=(1.0, 0.36, 0.035), grey=1, bright=2.7, metal=0.0, rough=0.9, bump=0.8, wear=1.0, grime=0.3)


def red():
    return scanned('Red cap', 'green_metal_rust', 0.5, tint=(1.0, 0.07, 0.04), grey=1, bright=1.3, metal=0.0, wear=1.0, grime=0.8)


def dark():
    return scanned('Dark steel', 'rusty_metal_04', 1.5, tint=(1.0, 0.95, 0.89), grey=0.8, bright=0.17, metal=0.35, rough=0.95, bump=0.7, wear=0.9, grime=0.4, shift=(0.3, 0.2, 0.7))


def even_lights():
    """Gentler than the room, so text stays readable anywhere on a plate."""
    world('machine_shop_01', 0.2, 40)
    lamp('Key', 1500, -700, -2.2, (1200, 500), 60, WARM, 1.2)
    lamp('Left', 200, -500, -1.8, (500, 600), 28, COOL, 1.2)


def surface(mat):
    camera()
    even_lights()
    prism('Surface', rect(-100, -100, 2120, 1280), -0.03, 0.0, mat(), 0)


def bolt():
    camera()
    lights()
    screw(960, 540, 0.0, plain('Bolt', (0.25, 0.23, 0.21), 0.4, 1.0), 0.02, 0.3)
    cut(930, 510, 60, 60)


def cut(x, y, w, h):
    r = bpy.context.scene.render
    r.film_transparent = r.use_border = r.use_crop_to_border = True
    r.border_min_x, r.border_max_x = x / 1920, (x + w) / 1920
    r.border_min_y, r.border_max_y = 1 - (y + h) / 1080, 1 - y / 1080


def edge(mat):
    """A plate alone on nothing; its rim is cut into nine parts for borders."""
    camera()
    even_lights()
    prism('Plate', rect(660, 340, 600, 400), -0.03, 0.0, mat(), 0.007, 5)
    cut(660, 340, 600, 400)


def turned(px, py, y0, y1, r0, r1, mat, bevel=0.002, vertices=64):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=r0, radius2=r1, depth=abs(y1 - y0), location=at(px, py, (y0 + y1) / 2), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object
    o.data.materials.append(mat)
    soften(o, bevel)
    return o


def toggle(px, py, up, chrome, dark):
    turned(px, py, 0.0, -0.006, 0.030, 0.030, dark, vertices=6)
    turned(px, py, -0.006, -0.018, 0.018, 0.017, chrome)
    tip = at(px, py - (34 if up else -34), -0.075)
    cable([at(px, py, -0.012), (at(px, py, -0.012) + tip) / 2, tip], 0.006, chrome)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.010, location=tip, segments=32, ring_count=16)
    bpy.context.object.data.materials.append(chrome)
    bpy.ops.object.shade_smooth()


def knob(px, py, mat, mark, chrome, k=1.0, pointer=True):
    for i in range(11):
        a = math.radians(225 - i * 27)
        p0, p1 = [(px + r * math.cos(a), py - r * math.sin(a)) for r in (62 * k, 74 * k)]
        n = (3 * math.sin(a), 3 * math.cos(a))
        prism('Tick', [(p0[0] - n[0], p0[1] - n[1]), (p1[0] - n[0], p1[1] - n[1]), (p1[0] + n[0], p1[1] + n[1]), (p0[0] + n[0], p0[1] + n[1])], -0.0008, 0.0, mark, 0)
    turned(px, py, 0, -0.008, 0.052 * k, 0.050 * k, chrome)
    for i in range(24):
        a = i * math.tau / 24
        turned(px + 41 * k * math.cos(a), py + 41 * k * math.sin(a), -0.008, -0.045, 0.0055, 0.005, mat, 0.001, 12)
    turned(px, py, -0.008, -0.048, 0.042 * k, 0.039 * k, mat, 0.004)
    if not pointer:
        return
    a = math.radians(225 - 7 * 27)
    prism('Pointer', [(px + r * math.cos(a) + s * 3 * math.sin(a), py - r * math.sin(a) + s * 3 * math.cos(a)) for r, s in ((12, -1), (36, -1), (36, 1), (12, 1))], -0.0492, -0.047, mark, 0)


def tv_screen(parts, mat):
    """Lays a picture on the television's glass by projecting onto the model."""
    o = next(p for p in parts if p.type == 'MESH')
    n, x0, x1, z0, z1 = 20, -0.149, 0.149, 0.134, 0.354
    verts, uvs, faces = [], [], []
    inv = o.matrix_world.inverted()
    parent = bpy.data.objects['television_02 root'].matrix_world
    dg = bpy.context.evaluated_depsgraph_get()
    direction = (inv.to_3x3() @ parent.to_3x3() @ Vector((0, 1, 0))).normalized()
    for j in range(n + 1):
        for i in range(n + 1):
            u, v = i / n, j / n
            p = Vector((x0 + (x1 - x0) * u, -0.5, z0 + (z1 - z0) * v))
            hit, loc, _, _ = o.ray_cast(inv @ parent @ p, direction, depsgraph=dg)
            local = parent.inverted() @ o.matrix_world @ loc if hit else p
            verts.append(parent @ Vector((p.x, local.y - 0.0015, p.z)))
            uvs.append((0.04 + 0.92 * u, 0.04 + 0.92 * v))
    print('TV depth', [round((parent.inverted() @ verts[k]).y, 3) for k in (0, n // 2, len(verts) // 2, len(verts) - 1)])
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            faces.append((a, a + 1, a + n + 2, a + n + 1))
    me = bpy.data.meshes.new('TV picture')
    me.from_pydata(verts, [], faces)
    layer = me.uv_layers.new()
    for loop in me.loops:
        layer.data[loop.index].uv = uvs[loop.vertex_index]
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat)
    link('TV picture', me)


scenes = {
    'room': room,
    'room-quiet': lambda: room(False),
    'wall': quiet,
    'plate': lambda: surface(dark),
    'enamel': lambda: surface(enamel_paint),
    'bolt': bolt,
    'plate-edge': lambda: edge(dark),
    'enamel-edge': lambda: edge(enamel_paint),
}

if __name__ == '__main__':
    assets, out, quality, *names = sys.argv[sys.argv.index('--') + 1:]
    for name in names or scenes:
        random.seed(7)
        start(assets)
        scenes[name]()
        render(Path(out) / f'{name}.jpg', quality)
