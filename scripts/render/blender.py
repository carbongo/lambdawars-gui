"""Runs inside Blender: lights each posed model the same way and renders it on a transparent background."""
import math
import pickle
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

work = pickle.loads(Path(sys.argv[-1]).read_bytes())

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
try:
    cycles = bpy.context.preferences.addons['cycles'].preferences
    cycles.compute_device_type = 'METAL'
    cycles.get_devices()
    for device in cycles.devices:
        device.use = device.type == 'METAL'
    scene.cycles.device = 'GPU'
except TypeError:
    print('No Metal: rendering on the processor')
scene.cycles.samples = work['samples']
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = work['pixels']
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'


def first(nodes, kind):
    return next(n for n in nodes if n.type == kind)


world = scene.world = bpy.data.worlds.new('world')
world.use_nodes = True
sky = first(world.node_tree.nodes, 'BACKGROUND')
sky.inputs[0].default_value = (.32, .36, .42, 1)
sky.inputs[1].default_value = .45


def light(place, size, energy, colour):
    lamp = bpy.data.lights.new('light', 'AREA')
    lamp.size, lamp.energy, lamp.color = size, energy, colour
    held = bpy.data.objects.new('light', lamp)
    held.location = place
    held.rotation_euler = (-Vector(place)).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(held)


light((3.2, -2.2, 3.2), 1.6, 330, (1, .9, .78))  # key
light((-2.4, 3, 2.4), 1.4, 620, (1, .72, .42))  # warm rim
light((-2.6, -3, 1.6), 1.4, 330, (.55, .75, 1))  # cold side
light((3, 3, .2), 3, 40, (1, .9, .8))  # fill

lens = bpy.data.cameras.new('camera')
lens.lens = 70
camera = scene.camera = bpy.data.objects.new('camera', lens)
scene.collection.objects.link(camera)


def material(part):
    made = bpy.data.materials.new(part['material'])
    made.use_nodes = True
    tree = made.node_tree
    surface = first(tree.nodes, 'BSDF_PRINCIPLED')
    surface.inputs['Roughness'].default_value = .55
    surface.inputs['Specular IOR Level'].default_value = .45

    def picture(path):
        node = tree.nodes.new('ShaderNodeTexImage')
        node.image = bpy.data.images.load(path, check_existing=True)
        node.image.alpha_mode = 'CHANNEL_PACKED'
        return node

    def math_node(operation, **values):
        node = tree.nodes.new('ShaderNodeMath')
        node.operation = operation
        for slot, value in values.items():
            node.inputs[int(slot[1:])].default_value = value
        return node

    link = tree.links.new
    base = part['base'] and picture(part['base'])
    if base:
        link(base.outputs[0], surface.inputs['Base Color'])
        if part['alpha']:
            link(base.outputs[1], surface.inputs['Alpha'])
        if part['glow']:
            strength = math_node('MULTIPLY', _1=2.5)
            link(base.outputs[0], surface.inputs['Emission Color'])
            link(base.outputs[1], strength.inputs[0])
            link(strength.outputs[0], surface.inputs['Emission Strength'])
    if part.get('iris'):
        surface.inputs['Roughness'].default_value = .18
        where = tree.nodes.new('ShaderNodeUVMap')
        where.uv_map = 'iris'
        iris = picture(part['iris'])
        iris.extension = 'CLIP'
        mix = tree.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        link(where.outputs[0], iris.inputs[0])
        link(iris.outputs[1], mix.inputs[0])
        link(base.outputs[0], mix.inputs[6])
        link(iris.outputs[0], mix.inputs[7])
        link(mix.outputs[2], surface.inputs['Base Color'])
    if part['bump']:
        bump = picture(part['bump'])
        bump.image.colorspace_settings.name = 'Non-Color'
        split = tree.nodes.new('ShaderNodeSeparateColor')
        flip = math_node('SUBTRACT', _0=1)  # Source stores green the other way up
        join = tree.nodes.new('ShaderNodeCombineColor')
        normal = tree.nodes.new('ShaderNodeNormalMap')
        normal.inputs[0].default_value = .8
        link(bump.outputs[0], split.inputs[0])
        link(split.outputs[0], join.inputs[0])
        link(split.outputs[1], flip.inputs[1])
        link(flip.outputs[0], join.inputs[1])
        link(split.outputs[2], join.inputs[2])
        link(join.outputs[0], normal.inputs[1])
        link(normal.outputs[0], surface.inputs['Normal'])
    return made


def thing(mesh, part, centre, radius):
    ids, triangles = np.unique(part['triangles'], return_inverse=True)
    made = bpy.data.meshes.new('part')
    points = (mesh['position'][ids] - centre) / radius
    made.from_pydata(points.tolist(), [], triangles.reshape(-1, 3)[:, ::-1].tolist())
    corners = np.array([loop.vertex_index for loop in made.loops])

    def unwrap(uv, **name):
        layer = made.uv_layers.new(**name)
        flat = uv[ids][corners].copy()
        flat[:, 1] = 1 - flat[:, 1]
        layer.data.foreach_set('uv', flat.ravel())
        return layer

    main = unwrap(mesh['uv'])
    if part.get('iris'):
        unwrap(part['iris_uv'], name='iris')
        main.active_render = True
    for polygon in made.polygons:
        polygon.use_smooth = True
    made.normals_split_custom_set_from_vertices(mesh['normal'][ids].tolist())
    made.materials.append(material(part))
    held = bpy.data.objects.new('part', made)
    scene.collection.objects.link(held)
    return held


for job in work['jobs']:
    meshes = pickle.loads(Path(job['meshes']).read_bytes())
    points = np.concatenate([m['position'][np.unique(p['triangles'])] for m in meshes for p in m['parts']])
    centre = (points.min(0) + points.max(0)) / 2
    radius = np.linalg.norm(points - centre, axis=1).max()
    things = [thing(m, p, centre, radius) for m in meshes for p in m['parts']]
    for t in things:
        t.rotation_euler = (0, 0, math.radians(job['turn']))

    round_, up = math.radians(-45), math.radians(job['above'])
    towards = Vector((math.cos(round_) * math.cos(up), math.sin(round_) * math.cos(up), math.sin(up)))
    camera.rotation_euler = (-towards).to_track_quat('-Z', 'Y').to_euler()
    camera.location = towards * 4
    bpy.context.view_layer.update()
    corners = [value for t in things for v in t.data.vertices for value in t.matrix_world @ v.co]
    fitted, _ = camera.camera_fit_coords(bpy.context.evaluated_depsgraph_get(), corners)
    camera.location = fitted + fitted.normalized() * .12

    scene.render.filepath = job['out']
    bpy.ops.render.render(write_still=True)
    for t in things:
        bpy.data.objects.remove(t)
