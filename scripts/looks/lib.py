"""Shared pieces for the rendered looks. 1 px of the 1920x1080 frame = 1 mm on the wall plane (y = 0)."""
import math
import re
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[2]
FONT = ROOT / 'node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-600-normal.woff'
ART = ROOT / 'src/assets'
ASSETS = Path('/tmp')


def start(assets):
    global ASSETS
    ASSETS = Path(assets)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.kernel_optimization_level = 'OFF'  # per-scene shader compiling takes minutes
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == 'METAL'
    c = scene.cycles
    c.device = 'GPU'
    c.use_denoising = True
    c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 6
    c.sample_clamp_indirect = 4
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    return scene


def at(px, py, y=0.0):
    return Vector(((px - 960) / 1000, y, (540 - py) / 1000))


def camera(distance=4.0, width=1.92, x=0.0, z=0.0, y=0.0, tilt=0.0):
    cam = bpy.data.cameras.new('Camera')
    cam.lens = 36 * distance / width
    o = link('Camera', cam)
    o.location = (x, y - distance, z)
    o.rotation_euler = (math.radians(90 - tilt), 0, 0)
    bpy.context.scene.camera = o
    return o


def link(name, data):
    o = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(o)
    return o


def world(hdr=None, strength=0.2, turn=0.0, colour=(0.02, 0.022, 0.026)):
    w = bpy.data.worlds.new('World')
    bpy.context.scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    bg = next((x for x in n if x.type == 'BACKGROUND'), None) or n.new('ShaderNodeBackground')
    out = next((x for x in n if x.type == 'OUTPUT_WORLD'), None) or n.new('ShaderNodeOutputWorld')
    l.new(bg.outputs[0], out.inputs[0])
    bg.inputs['Strength'].default_value = strength
    bg.inputs['Color'].default_value = (*colour, 1)
    if hdr:
        env = n.new('ShaderNodeTexEnvironment')
        env.image = bpy.data.images.load(str(ASSETS / f'{hdr}.hdr'))
        m, c = n.new('ShaderNodeMapping'), n.new('ShaderNodeTexCoord')
        m.inputs['Rotation'].default_value[2] = math.radians(turn)
        l.new(c.outputs['Generated'], m.inputs[0])
        l.new(m.outputs[0], env.inputs[0])
        l.new(env.outputs[0], bg.inputs['Color'])


def material(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    bsdf, out = t.nodes.new('ShaderNodeBsdfPrincipled'), t.nodes.new('ShaderNodeOutputMaterial')
    t.links.new(bsdf.outputs[0], out.inputs[0])
    return m, t, bsdf, out


def mix(t, a, b, fac, mode='MIX'):
    n = t.nodes.new('ShaderNodeMix')
    n.data_type, n.blend_type = 'RGBA', mode
    for socket, v in ((n.inputs[0], fac), (n.inputs[6], a), (n.inputs[7], b)):
        if hasattr(v, 'links'):
            t.links.new(v, socket)
        else:
            socket.default_value = v if not isinstance(v, tuple) else (*v, 1)[:4]
    return n.outputs[2]


def maths(t, op, a, b=0.0, clamp=False):
    n = t.nodes.new('ShaderNodeMath')
    n.operation, n.use_clamp = op, clamp
    for socket, v in zip(n.inputs, (a, b)):
        if hasattr(v, 'links'):
            t.links.new(v, socket)
        else:
            socket.default_value = v
    return n.outputs[0]


def ramp(t, value, lo, hi):
    n = t.nodes.new('ShaderNodeMapRange')
    n.inputs[1].default_value, n.inputs[2].default_value = lo, hi
    t.links.new(value, n.inputs[0])
    return n.outputs[0]


def noise(t, scale, detail=8, stretch=(1, 1, 1)):
    c, m, n = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeMapping'), t.nodes.new('ShaderNodeTexNoise')
    m.inputs['Scale'].default_value = stretch
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = scale, detail
    t.links.new(c.outputs['Object'], m.inputs[0])
    t.links.new(m.outputs[0], n.inputs['Vector'])
    return n.outputs[0]


def scanned(name, tex, size=1.0, tint=None, grey=0.0, bright=1.0, metal=None, rough=1.0, bump=1.0, wear=0.0, grime=0.0, turn=0.0, shift=(0, 0, 0)):
    """A scanned Poly Haven surface, box-mapped; wear bares steel on edges, grime darkens creases."""
    m, t, bsdf, _ = material(name)
    n, l = t.nodes, t.links
    c, mp = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / size,) * 3
    mp.inputs['Rotation'].default_value[1] = math.radians(turn)
    mp.inputs['Location'].default_value = shift
    geo = n.new('ShaderNodeNewGeometry')
    l.new(geo.outputs['Position'], mp.inputs[0])

    def img(kind, data=True):
        p = ASSETS / tex / f'{kind}.jpg'
        if not p.exists():
            return None
        i = n.new('ShaderNodeTexImage')
        i.image = bpy.data.images.load(str(p), check_existing=True)
        i.projection, i.projection_blend = 'BOX', 0.2
        if data:
            i.image.colorspace_settings.name = 'Non-Color'
        l.new(mp.outputs[0], i.inputs[0])
        return i.outputs[0]

    colour = img('diff', False)
    if grey:
        h = n.new('ShaderNodeHueSaturation')
        h.inputs['Saturation'].default_value = 1 - grey
        l.new(colour, h.inputs['Color'])
        colour = h.outputs[0]
    if tint:
        colour = mix(t, colour, tint, 1.0, 'MULTIPLY')
    if bright != 1:
        colour = mix(t, colour, (bright,) * 3, 1.0, 'MULTIPLY')
        colour.node.clamp_result = False
    r = img('rough')
    r = maths(t, 'MULTIPLY', r, rough, True) if r else None
    mt = img('metal') if metal is None else None
    metal_value = 0.0 if metal is None else metal
    if grime:
        ao = n.new('ShaderNodeAmbientOcclusion')
        ao.inputs['Distance'].default_value = 0.05
        dirt = maths(t, 'MULTIPLY', maths(t, 'SUBTRACT', 1.0, ao.outputs['AO']), maths(t, 'MULTIPLY', noise(t, 14), 2.6 * grime), True)
        colour = mix(t, colour, (0.012, 0.009, 0.007), dirt)
    if wear:
        bevel = n.new('ShaderNodeBevel')
        bevel.samples = 6
        bevel.inputs['Radius'].default_value = 0.006
        dot = n.new('ShaderNodeVectorMath')
        dot.operation = 'DOT_PRODUCT'
        l.new(bevel.outputs[0], dot.inputs[0])
        l.new(geo.outputs['Normal'], dot.inputs[1])
        edge = ramp(t, dot.outputs['Value'], 0.985, 0.86)
        chips = ramp(t, noise(t, 55, 10), 0.62 - 0.2 * wear, 0.66 - 0.2 * wear)
        mask = maths(t, 'MULTIPLY', edge, chips, True)
        colour = mix(t, colour, (0.42, 0.39, 0.36), mask)
        metal_value = maths(t, 'MAXIMUM', mt or metal_value, mask)
        r = maths(t, 'SUBTRACT', r, maths(t, 'MULTIPLY', mask, 0.25), True)
        mt = None
    l.new(colour, bsdf.inputs['Base Color'])
    l.new(r, bsdf.inputs['Roughness'])
    metal_value = mt or metal_value
    if hasattr(metal_value, 'links'):
        l.new(metal_value, bsdf.inputs['Metallic'])
    else:
        bsdf.inputs['Metallic'].default_value = metal_value
    nor = img('nor')
    # A box-mapped normal map has no tangent frame, so its slope drives a bump instead.
    sep = n.new('ShaderNodeSeparateColor')
    l.new(nor, sep.inputs[0])
    b = n.new('ShaderNodeBump')
    b.inputs['Strength'].default_value = 0.35 * bump
    b.inputs['Distance'].default_value = 0.004
    l.new(sep.outputs[1], b.inputs['Height'])
    l.new(b.outputs[0], bsdf.inputs['Normal'])
    return m


def plain(name, colour, rough=0.4, metal=0.0, coat=0.0):
    m, t, bsdf, _ = material(name)
    bsdf.inputs['Base Color'].default_value = (*colour, 1)
    bsdf.inputs['Metallic'].default_value = metal
    bsdf.inputs['Coat Weight'].default_value = coat
    r = maths(t, 'ADD', maths(t, 'MULTIPLY', noise(t, 30), 0.35), rough - 0.17, True)
    t.links.new(r, bsdf.inputs['Roughness'])
    return m


def glow(name, colour, strength):
    m, t, bsdf, _ = material(name)
    bsdf.inputs['Base Color'].default_value = (*colour, 1)
    bsdf.inputs['Emission Color'].default_value = (*colour, 1)
    bsdf.inputs['Emission Strength'].default_value = strength
    return m


def picture(name, path, strength=1.0, scan=0, saturation=1.0, tint=None, contrast=1.0):
    m, t, bsdf, _ = material(name)
    i = t.nodes.new('ShaderNodeTexImage')
    i.image = bpy.data.images.load(str(path), check_existing=True)
    colour = i.outputs[0]
    h = t.nodes.new('ShaderNodeHueSaturation')
    h.inputs['Saturation'].default_value = saturation
    t.links.new(colour, h.inputs['Color'])
    colour = h.outputs[0]
    if contrast != 1:
        g = t.nodes.new('ShaderNodeGamma')
        g.inputs[1].default_value = contrast
        t.links.new(colour, g.inputs[0])
        colour = g.outputs[0]
    if tint:
        colour = mix(t, colour, tint, 1.0, 'MULTIPLY')
    if scan:
        w, uv = t.nodes.new('ShaderNodeTexWave'), t.nodes.new('ShaderNodeTexCoord')
        w.bands_direction = 'Y'
        w.inputs['Scale'].default_value = scan
        t.links.new(uv.outputs['UV'], w.inputs[0])
        colour = mix(t, colour, (0.25, 0.25, 0.25), maths(t, 'MULTIPLY', w.outputs[1], 0.6), 'MULTIPLY')
    bsdf.inputs['Base Color'].default_value = (0.01, 0.01, 0.01, 1)
    bsdf.inputs['Roughness'].default_value = 0.12
    t.links.new(colour, bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value = strength
    return m


def prism(name, points, front, back, mat, bevel=0.004, segments=3):
    """Extrudes a polygon given in frame pixels, from y = front to y = back."""
    pts = [at(*p) for p in points]
    if sum(a.x * b.z - b.x * a.z for a, b in zip(pts, pts[1:] + pts[:1])) < 0:
        pts.reverse()
    n = len(pts)
    verts = [(p.x, front, p.z) for p in pts] + [(p.x, back, p.z) for p in pts]
    faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.materials.append(mat)
    o = link(name, me)
    if bevel:
        soften(o, bevel, segments)
    return o


def soften(o, width, segments=3):
    b = o.modifiers.new('Bevel', 'BEVEL')
    b.width, b.segments, b.limit_method, b.harden_normals = width, segments, 'ANGLE', True
    for p in o.data.polygons:
        p.use_smooth = True


def rect(x, y, w, h):
    return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]


def cut_corner(x, y, w, h, c, corner='br'):
    r = {'br': [(x, y), (x + w, y), (x + w, y + h - c), (x + w - c, y + h), (x, y + h)],
         'tr': [(x, y), (x + w - c, y), (x + w, y + c), (x + w, y + h), (x, y + h)]}
    return r[corner]


def hole(o, points, depth=1.0):
    cutter = prism(f'{o.name} cut', points, -depth, depth, o.data.materials[0], bevel=0)
    cutter.hide_render = True
    cutter.display_type = 'WIRE'
    b = o.modifiers.new('Hole', 'BOOLEAN')
    b.operation, b.object, b.solver = 'DIFFERENCE', cutter, 'EXACT'
    names = [m.name for m in o.modifiers]
    if 'Bevel' in names:
        o.modifiers.move(len(names) - 1, names.index('Bevel'))


def screw(px, py, y, mat, r=0.011, turn=0.5):
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=r, depth=0.008, location=at(px, py, y - 0.002), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object
    o.data.materials.append(mat)
    soften(o, 0.0018)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=r * 0.5, depth=0.01, location=at(px, py, y - 0.006), rotation=(math.pi / 2, turn, 0))
    c = bpy.context.object
    c.hide_render = True
    b = o.modifiers.new('Socket', 'BOOLEAN')
    b.object, b.solver = c, 'EXACT'
    return o


def text(body, px, py, size, mat, y=-0.001, align='LEFT', depth=0.0):
    """size is the cap height in pixels, py the baseline."""
    cu = bpy.data.curves.new(body, 'FONT')
    cu.body, cu.font, cu.align_x = body, bpy.data.fonts.load(str(FONT), check_existing=True), align
    cu.size, cu.extrude = size / 1000 / 0.44, depth
    cu.materials.append(mat)
    o = link(body, cu)
    o.location, o.rotation_euler = at(px, py, y), (math.pi / 2, 0, 0)
    return o


def shape(name, polys, mat, extrude, bevel, holes=True):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions, cu.fill_mode = '2D', 'BOTH'
    cu.extrude, cu.bevel_depth, cu.bevel_resolution = extrude, bevel, 3
    for pts in polys:
        s = cu.splines.new('POLY')
        s.points.add(len(pts) - 1)
        for p, (x, y) in zip(s.points, pts):
            p.co = (x, y, 0, 1)
        s.use_cyclic_u = True
    cu.materials.append(mat)
    # Box mapping follows the object's own axes, so the rotation goes into the mesh.
    flat = link(name, cu)
    me = bpy.data.meshes.new_from_object(flat.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(flat)
    me.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
    return link(name, me)


def logo_polys(width, name='outline'):
    src = (ROOT / 'src/components/ui/logoShapes.ts').read_text()
    d = re.search(rf"export const {name} = '([^']+)'", src)[1]
    polys = [[tuple(map(float, p)) for p in re.findall(r'(-?[\d.]+) (-?[\d.]+)', part)] for part in d.split('Z') if part.strip()]
    xs = [x for p in polys for x, _ in p]
    ys = [y for p in polys for _, y in p]
    k = width / (max(xs) - min(xs))
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    return [[((x - cx) * k, (cy - y) * k) for x, y in p] for p in polys]


def lambda_polys(size):
    k = size / 100
    ring = lambda r: [(r * k * math.cos(i * math.tau / 96), r * k * math.sin(i * math.tau / 96)) for i in range(96)]
    letter = [(30, 22), (44, 22), (74, 80), (61, 80), (50, 58), (39, 80), (26, 80), (43, 47), (38, 36), (30, 36)]
    return [ring(48.5), ring(39.5)], [[((x - 50) * k, (50 - y) * k) for x, y in letter]]


def lamp(name, px, py, y, target, power, colour, size=0.3, size_y=None, spread=180):
    li = bpy.data.lights.new(name, 'AREA')
    li.energy, li.color, li.size, li.spread = power, colour, size, math.radians(spread)
    if size_y:
        li.shape, li.size_y = 'RECTANGLE', size_y
    o = link(name, li)
    o.location = at(px, py, y)
    o.rotation_euler = (at(*target) - o.location).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False
    return o


def model(name, location, scale=1.0, turn=0.0, only=None, rotation=None):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(ASSETS / name / f'{name}.gltf'))
    new = [o for o in bpy.data.objects if o not in before]
    if only:
        for o in [o for o in new if o.type == 'MESH' and o.name.split('.')[0] not in only]:
            new.remove(o)
            bpy.data.objects.remove(o)
    root = link(f'{name} root', None)
    for o in new:
        if o.parent is None:
            o.parent = root
    root.location, root.scale = location, (scale,) * 3
    root.rotation_euler = rotation or (0, 0, math.radians(turn))
    bpy.context.view_layer.update()
    return root, new


def frame_position(*points):
    scene = bpy.context.scene
    bpy.context.view_layer.update()
    seen = [world_to_camera_view(scene, scene.camera, Vector(p)) for p in points]
    return [(round(v.x * 1920), round((1 - v.y) * 1080)) for v in seen]


def cable(points, r, mat):
    cu = bpy.data.curves.new('Cable', 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = '3D', r, 6, 24
    s = cu.splines.new('BEZIER')
    s.bezier_points.add(len(points) - 1)
    for b, p in zip(s.bezier_points, points):
        b.co = p
        b.handle_left_type = b.handle_right_type = 'AUTO'
    cu.materials.append(mat)
    return link('Cable', cu)


def render(path, quality):
    r = bpy.context.scene.render
    r.resolution_x, r.resolution_y = 1920, 1080
    r.resolution_percentage = 100 if quality == 'final' else 50
    bpy.context.scene.cycles.samples = 220 if quality == 'final' else 40
    if r.film_transparent:
        r.image_settings.file_format, r.image_settings.color_mode, path = 'PNG', 'RGBA', path.with_suffix('.png')
    else:
        r.image_settings.file_format, r.image_settings.quality = 'JPEG', 90
    r.filepath = str(path)
    bpy.ops.render.render(write_still=True)
