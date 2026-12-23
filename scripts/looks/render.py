"""Renders the backgrounds of the looks.

blender -b --factory-startup -P scripts/looks/render.py -- <assets> <out> <draft|final> [scene ...]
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


def emblem():
    world('machine_shop_01', 0.12, 40)
    camera()
    wall = scanned('Wall plate', 'metal_plate_02', 1.1, grey=0.6, bright=0.55, rough=1.0, bump=1.4, wear=0.5, grime=0.6)
    trim = scanned('Trim', 'green_metal_rust', 0.8, grey=1, bright=0.35, metal=0.0, wear=1.0, grime=1.0)
    bolt = plain('Bolt', (0.25, 0.23, 0.21), 0.4, 1.0)
    edges = [0, 640, 1290, 1920]
    for a, b in zip(edges, edges[1:]):
        for top, bottom in ((-40, 850), (850, 1130)):
            prism('Plate', rect(a + 3 - 40 * (a == 0), top + 3, b - a - 6 + 40 * (b == 1920) + 40 * (a == 0), bottom - top - 6), 0, 0.05, wall, 0.006)
    prism('Beam', rect(-60, 818, 2040, 64), -0.03, 0.0, trim, 0.006)
    for x in range(40, 1920, 92):
        screw(x, 850, -0.03, bolt, 0.013, random.random())
    steel = scanned('Cast steel', 'rusty_metal_04', 0.9, grey=0.45, bright=1.3, metal=0.8, rough=0.8, bump=1.2, wear=1.0, grime=0.5)
    logo = shape('Emblem', logo_polys(0.80), steel, 0.05, 0.012)
    logo.location = at(1370, 440, -0.10)
    lit = shape('Emblem light', logo_polys(0.77), glow('Edge light', AMBER, 9), 0.004, 0)
    lit.location = at(1370, 440, -0.028)
    lamp('Key', 1900, -250, -0.9, (1300, 420), 38, WARM, 0.25)
    lamp('Rim', 500, 60, -0.35, (1200, 420), 9, COOL, 0.6)
    lamp('Fill', 300, 1000, -1.6, (700, 600), 5, COOL, 1.2)


PANEL_BUTTONS = [('FACTIONS', 0), ('NEWS', 1), ('WORKSHOP', 2), ('SETTINGS', 3)]


def panel(lit=False):
    world('machine_shop_01', 0.32, 200)
    camera()
    paint = scanned('Panel paint', 'green_metal_rust', 0.9, tint=(1.0, 0.93, 0.86), grey=1, bright=1.0, metal=0.0, rough=1.1, bump=1.0, wear=0.9, grime=1.0)
    frame = scanned('Frame', 'rusty_metal_04', 0.7, grey=0.75, bright=0.4, metal=0.5, wear=1.0, grime=1.0)
    key = scanned('Button', 'green_metal_rust', 0.5, grey=1, bright=0.35, metal=0.0, rough=0.9, wear=0.7, grime=0.6, shift=(0.3, 0.2, 0.7))
    bolt = plain('Bolt', (0.3, 0.28, 0.26), 0.35, 1.0)
    rubber = plain('Bakelite', (0.012, 0.011, 0.01), 0.35, 0.0, 0.3)
    print_ = plain('Printed label', (0.62, 0.57, 0.47), 0.6)
    chrome = plain('Chrome', (0.6, 0.58, 0.55), 0.2, 1.0)
    prism('Back', rect(-100, -100, 2120, 1280), 0.16, 0.2, plain('Dark', (0.01, 0.01, 0.01)), 0)
    plate = prism('Panel', rect(58, 48, 1804, 984), 0, 0.03, paint, 0.007)
    rack = prism('Rack', rect(-60, -60, 2040, 1200), -0.02, 0.05, frame, 0.008)
    hole(rack, rect(48, 38, 1824, 1004))
    for x in (92, 700, 1828):
        for y in (84, 996):
            screw(x, y, 0, bolt, 0.013, random.random())

    def button(x, y, w, h, label, size, on, colour=AMBER):
        hole(plate, rect(x - 7, y - 7, w + 14, h + 14))
        prism(f'{label} well', rect(x - 7, y - 7, w + 14, h + 14), 0.029, 0.034, rubber, 0)
        prism(label, rect(x, y, w, h), -0.026, 0.03, key, 0.007, 4)
        text(label, x + 48, y + h / 2 + size / 2, size, glow(f'{label} light', colour, 9 if on else 0.55), -0.0275)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.010, location=at(x + w - 44, y + h / 2, -0.026), segments=32, ring_count=16)
        bpy.context.object.data.materials.append(glow(f'{label} lamp', colour, 24 if on else 0.25))
        bpy.ops.object.shade_smooth()

    button(120, 268, 540, 200, 'PLAY', 78, True)
    for label, i in PANEL_BUTTONS:
        button(120, 500 + i * 108, 540, 88, label, 26, lit)
    text('LAMBDA WARS', 120, 186, 40, print_)

    # Display: the battlefield on a recessed tube.
    s = (760, 130, 1040, 610)
    hole(plate, rect(*s))
    bezel = prism('Bezel', rect(s[0] - 26, s[1] - 26, s[2] + 52, s[3] + 52), -0.022, 0.01, rubber, 0.012, 5)
    hole(bezel, rect(s[0] + 16, s[1] + 16, s[2] - 32, s[3] - 32))
    screen(at(s[0] + s[2] / 2, s[1] + s[3] / 2, 0.012), s[2] / 1000, s[3] / 1000, 0.02, picture('Feed', ART / 'bg/bg1.jpg', 1.15, 60, 1.1, (1.0, 0.84, 0.64), 1.7))
    for x, y in ((750, 120), (1810, 120), (750, 750), (1810, 750)):
        screw(x, y, -0.022, bolt, 0.008, random.random())

    # Controls that do something: music, sound, volume, and quit under a red cap.
    for x, label, up in ((800, 'MUSIC', True), (960, 'SOUND', True)):
        toggle(x, 880, up, chrome, bolt)
        text(label, x, 978, 15, print_, align='CENTER')
    knob(1240, 880, rubber, print_, chrome)
    text('VOLUME', 1240, 978, 15, print_, align='CENTER')
    red = scanned('Red cap', 'green_metal_rust', 0.5, tint=(1.0, 0.07, 0.04), grey=1, bright=1.3, metal=0.0, wear=1.0, grime=0.8)
    hole(plate, rect(1521, 829, 238, 102))
    prism('Quit well', rect(1521, 829, 238, 102), 0.029, 0.034, rubber, 0)
    prism('Quit', rect(1528, 836, 224, 88), -0.024, 0.03, red, 0.008, 4)
    text('QUIT', 1640, 893, 26, print_, -0.0255, 'CENTER')
    lamp('Key', 100, -500, -1.1, (900, 500), 42, WARM, 0.35)
    lamp('Rake', 2300, 200, -0.45, (1200, 700), 14, COOL, 0.5)


def screen(centre, w, h, bulge, mat, n=24):
    """A slightly domed picture tube."""
    verts, faces, uvs = [], [], []
    for j in range(n + 1):
        for i in range(n + 1):
            u, v = i / n, j / n
            d = bulge * (1 - ((2 * u - 1) ** 2 + (2 * v - 1) ** 2) / 2)
            verts.append((centre.x + (u - 0.5) * w, centre.y - d, centre.z + (v - 0.5) * h))
            uvs.append((u, v))
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            faces.append((a, a + 1, a + n + 2, a + n + 1))
    me = bpy.data.meshes.new('Screen')
    me.from_pydata(verts, [], faces)
    layer = me.uv_layers.new()
    for loop in me.loops:
        layer.data[loop.index].uv = uvs[loop.vertex_index]
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat)
    return link('Screen', me)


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


def knob(px, py, mat, mark, chrome):
    for i in range(11):
        a = math.radians(225 - i * 27)
        p0, p1 = [(px + r * math.cos(a), py - r * math.sin(a)) for r in (62, 74)]
        n = (3 * math.sin(a), 3 * math.cos(a))
        prism('Tick', [(p0[0] - n[0], p0[1] - n[1]), (p1[0] - n[0], p1[1] - n[1]), (p1[0] + n[0], p1[1] + n[1]), (p0[0] + n[0], p0[1] + n[1])], -0.0008, 0.0, mark, 0)
    turned(px, py, 0, -0.008, 0.052, 0.050, chrome)
    for i in range(24):
        a = i * math.tau / 24
        turned(px + 41 * math.cos(a), py + 41 * math.sin(a), -0.008, -0.045, 0.0055, 0.005, mat, 0.001, 12)
    turned(px, py, -0.008, -0.048, 0.042, 0.039, mat, 0.004)
    a = math.radians(225 - 7 * 27)
    prism('Pointer', [(px + r * math.cos(a) + s * 3 * math.sin(a), py - r * math.sin(a) + s * 3 * math.cos(a)) for r, s in ((12, -1), (36, -1), (36, 1), (12, 1))], -0.0492, -0.047, mark, 0)


def terminal():
    world('abandoned_garage', 0.10, 90)
    camera()
    slab = scanned('Combine steel', 'metal_plate_02', 1.3, grey=0.75, bright=0.62, rough=1.0, bump=1.2, wear=0.8, grime=0.8)
    dark = scanned('Dark steel', 'metal_plate_02', 0.9, grey=0.8, bright=0.3, rough=0.9, wear=0.4, grime=0.8)
    enamel = scanned('Play plate', 'green_metal_rust', 0.7, tint=(1.0, 0.44, 0.07), grey=1, bright=3.4, metal=0.0, rough=0.9, bump=0.8, wear=1.0, grime=0.4)
    bolt = plain('Bolt', (0.2, 0.2, 0.2), 0.4, 1.0)
    prism('Wall', rect(-80, -80, 2080, 1240), 0.10, 0.14, dark, 0)
    # Slabs lean across the wall the way Combine walls are stacked.
    slabs = [([(-80, -80), (900, -80), (840, 260), (840, 1160), (-80, 1160)], -0.0),
             ([(912, -80), (1330, -80), (1262, 420), (1262, 1160), (852, 1160), (852, 262)], -0.05),
             ([(1342, -80), (2000, -80), (2000, 1160), (1274, 1160), (1274, 422)], -0.02)]
    walls = [prism(f'Slab {i}', pts, y, 0.10, slab, 0.008) for i, (pts, y) in enumerate(slabs)]
    hole(walls[0], cut_corner(100, 170, 644, 742, 70))
    prism('Recess', rect(90, 160, 664, 762), 0.035, 0.06, dark, 0)
    strip = glow('Light strip', AMBER, 16)
    prism('Strip', rect(108, 184, 7, 714), 0.018, 0.035, strip, 0.001)
    prism('Play', cut_corner(134, 196, 578, 164, 46, 'tr'), -0.012, 0.035, enamel, 0.005)
    for i in range(1, 5):
        prism('Row line', rect(134, 384 + i * 100 - 2, 590, 3), 0.031, 0.036, bolt, 0.0005)
    for x, y in ((60, 60), (60, 1020), (890, 1040), (1225, 1040), (1880, 60), (1880, 1020), (1310, 1020)):
        screw(x, y, {890: -0.05, 1225: -0.05, 1880: -0.02, 1310: -0.02}.get(x, 0), bolt, 0.012, random.random())
    # The resistance has been here.
    ring, letter = lambda_polys(0.54)
    m, t, bsdf, out = material('Sprayed paint')
    shade = maths(t, 'ADD', maths(t, 'MULTIPLY', noise(t, 7, 12), 1.1), -0.12, True)
    t.links.new(mix(t, (0.05, 0.008, 0.001), (0.36, 0.062, 0.003), shade), bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.65
    clear, blend = t.nodes.new('ShaderNodeBsdfTransparent'), t.nodes.new('ShaderNodeMixShader')
    worn = maths(t, 'ADD', maths(t, 'MULTIPLY', noise(t, 5, 4), 0.45), maths(t, 'MULTIPLY', noise(t, 70, 12, (1, 1, 0.35)), 0.55))
    t.links.new(ramp(t, worn, 0.37, 0.50), blend.inputs[0])
    t.links.new(clear.outputs[0], blend.inputs[1])
    t.links.new(bsdf.outputs[0], blend.inputs[2])
    t.links.new(blend.outputs[0], out.inputs[0])
    for polys in (ring, letter):
        shape('Paint', polys, m, 0, 0).location = at(1600, 520, -0.0212)
    for x, y, h in ((1490, 700, 170), (1716, 700, 240), (1580, 772, 90)):
        prism('Drip', [(x - 4, y), (x + 4, y), (x + 1.5, y + h), (x - 1.5, y + h)], -0.0211, -0.0205, m, 0)
    rubber = plain('Cable', (0.015, 0.014, 0.013), 0.5)
    red = plain('Red cable', (0.12, 0.008, 0.004), 0.5)
    for i, (r, mat) in enumerate(((0.013, rubber), (0.009, red), (0.011, rubber))):
        cable([at(1150 + i * 26, -60, -0.075), at(1140 + i * 24, 330, -0.08), at(1120 + i * 30, 620, -0.085), at(1190 + i * 22, 900, -0.09), at(1420 + i * 14, 1130, -0.09)], r, mat)
    model('industrial_wall_lamp', at(1600, 130, -0.02), 0.55, rotation=(0, math.radians(90), 0))
    lamp('Bulb', 1600, 160, -0.2, (1600, 620, 0), 4, WARM, 0.1)
    lamp('Key', 700, -500, -0.9, (500, 500), 30, WARM, 0.4)
    lamp('Rim', 2300, 900, -0.5, (1500, 600), 9, COOL, 0.6)
    lamp('Recess', 420, 1300, -0.8, (430, 620, 0.03), 7, WARM, 0.5)


def lookout():
    world('abandoned_garage', 0.05, 0)
    camera(2.6)
    concrete = scanned('Concrete', 'concrete_wall_006', 1.5, grey=0.35, bright=0.95, metal=0.0, bump=2.2, grime=0.5)
    steel = scanned('Steel frame', 'rusty_metal_04', 0.6, grey=0.35, bright=0.7, metal=0.6, wear=0.8, grime=0.8)
    dark = plain('Rubber', (0.015, 0.014, 0.013), 0.5)
    o = (800, 150, 1010, 620)
    wall = prism('Wall', rect(-300, -300, 2520, 1700), 0, 0.42, concrete, 0.014, 4)
    hole(wall, rect(*o))
    frame = prism('Frame', rect(o[0] - 34, o[1] - 34, o[2] + 68, o[3] + 68), -0.016, 0.02, steel, 0.005)
    hole(frame, rect(o[0] + 4, o[1] + 4, o[2] - 8, o[3] - 8))
    for x in range(o[0] + 60, o[0] + o[2], 178):
        for y in (o[1] - 15, o[1] + o[3] + 15):
            screw(x, y, -0.016, steel, 0.010, random.random())
    for x in (1136, 1474):
        turned_bar(x, o[1], o[3], 0.24, steel)
    prism('Sill', rect(o[0] - 90, o[1] + o[3] + 34, o[2] + 180, 30), -0.26, 0.0, steel, 0.005)
    view = picture('Battlefield', ART / 'bg/bg1.jpg', 1.7, 0, 1.15, (1.0, 0.76, 0.52), 1.8)
    screen(at(1850, 365, 3.2), 2.66, 1.5, 0, view, 2)
    sill = o[1] + o[3] + 34
    model('vintage_radio_transceiver', at(1480, sill, -0.12), 0.92, -14, ['vintage_radio_transceiver', 'vintage_radio_transceiver_dial', 'vintage_radio_transceiver_speaker', 'vintage_radio_transceiver_microphone', 'vintage_radio_transceiver_cables'])
    model('portable_searchlight', at(1130, sill - 76, -0.12), 0.9, 35)
    for i in range(3):
        cable([at(-50, 60 + i * 26, -0.02), at(260, 66 + i * 24, -0.022), at(560, 62 + i * 26, -0.02), at(690, 100 + i * 12, -0.022), at(716 - i * 22, 340, -0.022), at(712 - i * 22, 1120, -0.022)], 0.008, dark)
    model('industrial_wall_lamp', at(420, 170, 0), 0.62, rotation=(0, math.radians(90), 0))
    lamp('Bulb', 420, 210, -0.2, (430, 560, 0), 3.2, WARM, 0.12)
    lamp('Day', 1300, 160, 1.6, (1240, 640, -0.2), 70, (1.0, 0.72, 0.46), 1.4, 0.8)
    lamp('Room', 1900, 1300, -1.8, (1200, 700), 9, COOL, 1.0)
    lamp('Desk light', 700, 200, -0.9, (1450, 740, -0.1), 7, WARM, 0.2, spread=60)


def turned_bar(px, top, h, y, mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.011, depth=h / 1000, location=at(px, top + h / 2, y))
    bpy.context.object.data.materials.append(mat)
    bpy.ops.object.shade_smooth()


def post():
    """Real sizes in metres: a desk with a DEC VT220 and its LK201 keyboard, a television and a field radio."""
    world('abandoned_workshop_02', 0.10, 120)
    camera(2.3, 1.52, z=0.33, y=0, tilt=1.5)
    wall = scanned('Wall', 'concrete_wall_006', 1.6, grey=0.4, bright=0.75, metal=0.0, bump=2.0, grime=0.4)
    desk = scanned('Desk top', 'green_metal_rust', 1.2, grey=1, bright=0.5, metal=0.0, wear=0.8, grime=0.8)
    case = scanned('Terminal plastic', 'green_metal_rust', 1.6, tint=(1.0, 0.84, 0.62), grey=1, bright=3.6, metal=0.0, rough=1.2, bump=0.25, grime=1.4)
    keys = scanned('Key plastic', 'green_metal_rust', 1.6, tint=(1.0, 0.86, 0.66), grey=1, bright=4.2, metal=0.0, rough=1.1, bump=0.2, grime=0.8)
    dark = plain('Dark plastic', (0.02, 0.018, 0.016), 0.4, 0.0, 0.2)
    X = lambda x, z: (960 + x * 1000, 540 - z * 1000)
    box = lambda n, x, z, w, h, y0, y1, m, b=0.006: prism(n, [X(x, z), X(x + w, z), X(x + w, z + h), X(x, z + h)], y0, y1, m, b, 4)
    box('Wall', -2, -1, 4, 3, 0.45, 0.6, wall, 0)
    box('Desk', -1.4, -0.04, 2.8, 0.04, -0.62, 0.45, desk, 0.006)
    # VT220: housing, sloped foot, deep-set tube.
    body = box('Terminal', -0.285, 0.055, 0.57, 0.445, -0.08, 0.30, case, 0.016)
    hole(body, [X(-0.235, 0.115), X(0.235, 0.115), X(0.235, 0.465), X(-0.235, 0.465)], 0.0799 + 0.08)
    inner = box('Tube bezel', -0.234, 0.116, 0.468, 0.348, -0.06, 0.02, dark, 0.004)
    hole(inner, [X(-0.212, 0.138), X(0.212, 0.138), X(0.212, 0.442), X(-0.212, 0.442)])
    glass = picture('Tube', ART / 'bg/bg2.jpg', 0.0)
    b = next(n for n in glass.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    for l in list(b.inputs['Emission Color'].links):
        glass.node_tree.links.remove(l)
    b.inputs['Emission Color'].default_value = (1.0, 0.36, 0.04, 1)
    b.inputs['Emission Strength'].default_value = 0.03
    b.inputs['Roughness'].default_value = 0.38
    screen(Vector((0, -0.028, 0.29)), 0.436, 0.316, 0.018, glass)
    for i in range(26):
        box('Vent', -0.24 + i * 0.0092, 0.478, 0.004, 0.012, -0.0803, -0.06, dark, 0)
    box('Foot', -0.18, 0.0, 0.36, 0.058, -0.03, 0.24, case, 0.01)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.004, location=(0.215, -0.081, 0.085))
    bpy.context.object.data.materials.append(glow('Power', AMBER, 30))
    keyboard(case, keys)
    print('TUBE', frame_position((-0.212, -0.06, 0.442), (0.212, -0.06, 0.138)))
    # Television with the campaign, radio, wall fittings.
    root, parts = model('television_02', (-0.535, 0.02, 0.0), 1.06, 10)
    tv_screen(parts, picture('Broadcast', ART / 'missions/sp_radio_tower.png', 1.5, 45, 0.5, (0.86, 1.0, 0.95)))
    model('vintage_radio_transceiver', (0.53, 0.0, 0.0), 1.15, -12, ['vintage_radio_transceiver', 'vintage_radio_transceiver_dial', 'vintage_radio_transceiver_speaker', 'vintage_radio_transceiver_morse_key_base', 'vintage_radio_transceiver_morse_key_arm'])
    model('power_box_01', (0.50, 0.40, 0.52), 0.72)
    rubber = plain('Cable', (0.015, 0.014, 0.013), 0.5)
    red = plain('Red cable', (0.22, 0.02, 0.01), 0.5)
    for i, m in enumerate((rubber, red, rubber)):
        cable([(0.42 + i * 0.03, 0.42, 0.38), (0.40 + i * 0.03, 0.41, 0.2), (0.34 + i * 0.04, 0.36, 0.02), (0.2, 0.33, 0.012 + i * 0.01)], 0.006, m)
        cable([(-0.62 + i * 0.03, 0.42, 1.0), (-0.60 + i * 0.03, 0.41, 0.7), (-0.56 + i * 0.05, 0.40, 0.4), (-0.45, 0.38, 0.1)], 0.006, m)
    model('industrial_wall_lamp', (-0.40, 0.45, 0.70), 0.6, rotation=(0, math.radians(90), 0))
    lamp3('Bulb', (-0.40, 0.25, 0.68), (-0.3, 0.1, 0.0), 3.0, WARM, 0.1)
    lamp3('Overhead', (0.35, -0.5, 1.5), (0.1, -0.1, 0.1), 16, WARM, 0.22)
    lamp3('Radio', (1.1, -0.7, 0.8), (0.5, 0, 0.1), 5, WARM, 0.2)
    lamp3('Window', (-1.6, -0.9, 0.9), (0, 0, 0.2), 9, COOL, 0.6)
    lamp3('Tube spill', (0, -0.12, 0.29), (0, -0.5, 0.0), 0.7, AMBER, 0.3)


def lamp3(name, location, target, power, colour, size):
    o = lamp(name, 0, 0, 0, (0, 0), power, colour, size)
    o.location = location
    o.rotation_euler = (Vector(target) - Vector(location)).to_track_quat('-Z', 'Y').to_euler()


def keyboard(case, keys):
    """LK201: main block, editing keys with arrows, number pad, function row."""
    pitch = 0.0188
    root = link('Keyboard', None)
    parts = []

    def slab(n, x, y, w, d, z0, z1, m, b):
        me = bpy.data.meshes.new(n)
        s = 0.86 if n == 'Key' else 1
        cx, cy = x + w / 2, y + d / 2
        v = [(cx + a * w / 2 * k, cy + c * d / 2 * k, z) for z, k in ((z0, 1), (z1, s)) for a, c in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        me.from_pydata(v, [], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
        me.materials.append(m)
        o = link(n, me)
        o.parent = root
        soften(o, b, 3)
        parts.append(o)

    width, depth = 0.465, 0.17
    slab('Base', -width / 2, 0, width, depth, 0, 0.020, case, 0.006)

    def key(col, row, w=1.0):
        slab('Key', -width / 2 + 0.014 + col * pitch, 0.012 + row * pitch, w * pitch - 0.0016, pitch - 0.0016, 0.018, 0.030, keys, 0.0018)

    for row, lead in enumerate((None, 1.6, 1.3, 1.0, 0.0)):
        if row == 0:
            key(0, 0, 1.5), key(1.5, 0, 1.5), key(3.4, 0, 8.4), key(12.2, 0, 1.5)
            continue
        col = 0
        if lead:
            key(0, row, lead)
            col = lead
        while col < 13:
            key(col, row)
            col += 1
        key(col, row, 14.6 - col)
    for c in range(3):
        key(15.4 + c, 1), key(15.4 + c, 3), key(15.4 + c, 4)
    key(16.4, 2)
    for r in range(5):
        for c in range(4):
            key(19.2 + c, r)
    for c in range(24):
        if c not in (5, 11, 16):
            key(c * 0.965, 6.6, 0.94)
    root.location, root.rotation_euler = (0.0, -0.38, 0.004), (math.radians(5), 0, 0)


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


scenes = {'emblem': emblem, 'panel': panel, 'panel-lit': lambda: panel(True), 'terminal': terminal, 'lookout': lookout, 'post': post}

if __name__ == '__main__':
    assets, out, quality, *names = sys.argv[sys.argv.index('--') + 1:]
    for name in names or scenes:
        random.seed(7)
        start(assets)
        scenes[name]()
        render(Path(out) / f'{name}.jpg', quality)
