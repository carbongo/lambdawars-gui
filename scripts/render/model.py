"""Reads Source models (MDL v48/49 with VVD and VTX), poses them and lists their meshes with materials."""
import math
import re
import struct

import numpy as np

from game import texture


def ints(fmt, data, at):
    return struct.unpack_from('<' + fmt, data, at)


def text(data, at):
    return data[at:data.index(b'\0', at)].decode('latin1')


def rotation(roll, pitch, yaw):
    cr, sr, cp, sp, cy, sy = (f(v) for v in (roll, pitch, yaw) for f in (math.cos, math.sin))
    return np.array([
        [cp * cy, sr * sp * cy - cr * sy, cr * sp * cy + sr * sy],
        [cp * sy, sr * sp * sy + cr * cy, cr * sp * sy - sr * cy],
        [-sp, sr * cp, cr * cp],
    ])


def quaternion(x, y, z, w):
    return np.array([
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
    ])


def packed(x, y, z, negative):
    return quaternion(x, y, z, (-1 if negative else 1) * math.sqrt(max(0, 1 - x * x - y * y - z * z)))


def quaternion48(data, at):
    x, y, z = ints('3H', data, at)
    return packed((x - 32768) / 32768, (y - 32768) / 32768, ((z & 0x7FFF) - 16384) / 16384, z & 0x8000)


def quaternion64(data, at):
    v = ints('Q', data, at)[0]
    return packed(*(((v >> shift & 0x1FFFFF) - 1048576) / 1048576.5 for shift in (0, 21, 42)), v >> 63)


def vector48(data, at):
    return np.frombuffer(data, np.float16, 3, at).astype(float)


def matrix(turn, move):
    m = np.eye(4)
    m[:3, :3], m[:3, 3] = turn, move
    return m


def unit(v):
    return v / np.linalg.norm(v)


class Model:
    def __init__(self, game, name):
        self.game, self.name = game, name
        data = self.data = game.read(name)
        if not data:
            raise FileNotFoundError(name)
        self.bones = []
        count, start = ints('2i', data, 156)
        for at in range(start, start + count * 216, 216):
            self.bones.append(dict(
                name=text(data, at + ints('i', data, at)[0]).lower(),
                parent=ints('i', data, at + 4)[0],
                position=ints('3f', data, at + 32),
                turn=ints('4f', data, at + 44),
                angles=ints('3f', data, at + 60),
                position_scale=ints('3f', data, at + 72),
                angle_scale=ints('3f', data, at + 84),
                inverse=np.vstack([np.array(ints('12f', data, at + 96)).reshape(3, 4), [0, 0, 0, 1]]),
            ))
        count, start = ints('2i', data, 180)
        self.animations = {text(data, at + ints('i', data, at + 4)[0]).lower(): at for at in range(start, start + count * 100, 100)}
        count, start = ints('2i', data, 336)
        self.includes = [text(data, at + ints('i', data, at + 4)[0]) for at in range(start, start + count * 8, 8)]
        self.blocks = None

    def pose(self, animation, frame):
        """Where each bone is in one frame; the animation may live in an included model."""
        waiting, seen = [self], set()
        while waiting:
            model = waiting.pop(0)
            if animation in model.animations:
                return model.frame(animation, frame)
            seen.add(model.name)
            waiting += [Model(self.game, i) for i in model.includes if i not in seen and self.game.read(i)]
        raise KeyError(f'{self.name} has no animation {animation}')

    def frame(self, animation, frame):
        data, base = self.data, self.animations[animation]
        flags, frames = ints('2i', data, base + 12)
        frame = min(frame, frames - 1)
        block, index = ints('2i', data, base + 52)
        sections, length = ints('2i', data, base + 80)
        if length:
            last = frames > length and frame == frames - 1
            section = frames // length + 1 if last else frame // length
            block, index = ints('2i', data, base + sections + section * 8)
            frame = 0 if last else frame - section * length
        if block:
            if self.blocks is None:
                self.blocks = self.game.read(text(data, ints('i', data, 348)[0]))
            at = ints('2i', data, ints('i', data, 356)[0] + block * 8)[0] + index
            data = self.blocks
        else:
            at = base + index
        return self.whole_frames(data, at, frame) if flags & 0x40 else self.bone_tracks(data, at, frame)

    def whole_frames(self, data, at, frame):
        still, moving, length = ints('3i', data, at)
        flags = data[at + 24:at + 24 + len(self.bones)]
        still, moving = at + still, at + moving + frame * length
        out = {}
        for bone, flag in zip(self.bones, flags):
            turn = move = None
            if flag & 2:
                turn, still = quaternion48(data, still), still + 6
            if flag & 1:
                move, still = vector48(data, still), still + 6
            if flag & 8:
                turn, moving = quaternion48(data, moving), moving + 6
            if flag & 4:
                move, moving = vector48(data, moving), moving + 6
            elif flag & 16:
                move, moving = np.array(ints('3f', data, moving)), moving + 12
            out[bone['name']] = (turn, move)
        return out

    def bone_tracks(self, data, at, frame):
        def value(track, axis, scale):
            offset = ints('h', data, track + 2 * axis)[0]
            if offset <= 0:
                return 0.0
            run, left = track + offset, frame
            while True:
                valid, total = data[run], data[run + 1]
                if not total:
                    return 0.0
                if left < total:
                    return ints('h', data, run + 2 * min(left + 1, valid))[0] * scale
                left -= total
                run += 2 + valid * 2

        out = {}
        while True:
            index, flags, following = ints('BBh', data, at)
            if index == 255:
                return out
            bone, track, turn, move = self.bones[index], at + 4, None, None
            added = 0 if flags & 16 else 1
            if flags & 2:
                turn, track = quaternion48(data, track), track + 6
            if flags & 32:
                turn, track = quaternion64(data, track), track + 8
            if flags & 1:
                move, track = vector48(data, track), track + 6
            if flags & 8:
                turn = rotation(*(value(track, k, bone['angle_scale'][k]) + added * bone['angles'][k] for k in range(3)))
                track += 6
            if flags & 4:
                move = np.array([value(track, k, bone['position_scale'][k]) + added * bone['position'][k] for k in range(3)])
            out[bone['name']] = (turn, move)
            if not following:
                return out
            at += following

    def placed(self, pose=None, held_by=None):
        """World matrix of every bone. `held_by` maps bone names of a holder to matrices, for weapons."""
        world = []
        for bone in self.bones:
            if held_by and bone['name'] in held_by:
                world.append(held_by[bone['name']])
                continue
            turn, move = (pose or {}).get(bone['name'], (None, None))
            own = matrix(quaternion(*bone['turn']) if turn is None else turn, bone['position'] if move is None else move)
            world.append(own if bone['parent'] < 0 else world[bone['parent']] @ own)
        if held_by and not any(b['name'] in held_by for b in self.bones):
            hand = held_by['valvebiped.anim_attachment_rh']
            return [hand @ w @ np.diag([.24, .24, .24, 1]) for w in world]
        return world

    def material(self, name):
        data = self.game.read(name)
        if not data:
            return {}
        pairs = re.findall(r'"?(\$?\w+)"?[ \t]+("[^"\n]*"|[^\s{}]+)', data.decode('latin1'))
        found = {k.lower(): v.strip('"').strip() for k, v in pairs}
        if 'include' in found and '$basetexture' not in found:
            found = {**self.material(found['include']), **found}
        return found

    def picture(self, name, folder):
        data = name and self.game.read(f'materials/{name}.vtf')
        if not data:
            return None
        path = folder / (re.sub('[^a-z0-9]', '_', name.lower()) + '.png')
        if not path.exists():
            texture(data).save(path)
        return str(path)

    def vertices(self, world):
        data = self.game.read(self.name[:-4] + '.vvd')
        fixes, fix_start, start = ints('3i', data, 48)
        layout = np.dtype([('weight', '<3f'), ('bone', '3u1'), ('bones', 'u1'), ('position', '<3f'), ('normal', '<3f'), ('uv', '<2f')])
        count = (len(data) - start) // 48
        raw = np.frombuffer(data, layout, count if fixes else min(count, ints('i', data, 16)[0]), start)
        if fixes:
            parts = (ints('3i', data, fix_start + i * 12) for i in range(fixes))
            raw = np.concatenate([raw[first:first + n] for level, first, n in parts if level >= 0])
        skin = np.stack([w @ b['inverse'] for w, b in zip(world, self.bones)])
        flat = np.c_[raw['position'], np.ones(len(raw))]
        position, normal = np.zeros((len(raw), 3)), np.zeros((len(raw), 3))
        for k in range(3):
            weight = (raw['weight'][:, k] * (k < raw['bones']))[:, None]
            m = skin[np.minimum(raw['bone'][:, k], len(skin) - 1)]
            position += weight * np.einsum('nij,nj->ni', m[:, :3, :], flat)
            normal += weight * np.einsum('nij,nj->ni', m[:, :3, :3], raw['normal'])
        return position, normal, np.array(raw['uv'])

    def mesh(self, world, folder, skin=0):
        position, normal, uv = self.vertices(world)
        stem = self.name[:-4]
        strips = self.game.read(stem + '.dx90.vtx') or self.game.read(stem + '.vtx')
        # Strip groups are 25 or 33 bytes depending on the compiler; only the right size gives sane counts.
        for size in (25, 33):
            try:
                parts = self.parts(strips, size, position, world, folder, skin)
                if max(p['triangles'].max() for p in parts) < len(position):
                    return dict(position=position, normal=normal, uv=uv, parts=parts)
            except (ValueError, struct.error, IndexError):
                if size == 33:
                    raise
        raise ValueError(f'{self.name}: unreadable meshes')

    def parts(self, strips, size, position, world, folder, skin):
        data = self.data
        textures, names_at, folders, folders_at, slots, skins, skins_at = ints('7i', data, 204)
        names = [text(data, at + ints('i', data, at)[0]) for at in range(names_at, names_at + textures * 64, 64)]
        paths = [text(data, ints('i', data, folders_at + 4 * i)[0]) for i in range(folders)]
        slot = ints(f'{slots}h', data, skins_at + 2 * slots * min(skin, skins - 1)) if slots else range(textures)
        body_count, bodies = ints('2i', data, 232)
        body_strips = ints('i', strips, 32)[0]
        out = []
        for b in range(body_count):
            body = bodies + b * 16
            models, _, index = ints('3i', data, body + 4)
            if not models:
                continue
            model = body + index
            meshes, meshes_at, _, first = ints('4i', data, model + 72)
            eyes_at = ints('2i', data, model + 100)[1]
            at = body_strips + b * 8
            at += ints('i', strips, at + 4)[0]
            at += ints('i', strips, at + 4)[0]
            lod = at + ints('i', strips, at + 4)[0]
            for m in range(meshes):
                mesh = model + meshes_at + m * 116
                material, _, _, offset = ints('4i', data, mesh)
                strip = lod + m * 9
                groups, groups_at = ints('2i', strips, strip)
                triangles = []
                for g in range(groups):
                    group = strip + groups_at + g * size
                    n, ids_at, corners, corners_at = ints('4i', strips, group)
                    if not (0 <= n < 70000 and 0 <= corners < 400000 and corners % 3 == 0):
                        raise ValueError('wrong strip group size')
                    ids = [ints('H', strips, group + ids_at + i * 9 + 4)[0] + offset + first // 48 for i in range(n)]
                    triangles += [ids[i] for i in np.frombuffer(strips, '<u2', corners, group + corners_at)]
                if not triangles:
                    continue
                name = names[slot[material]]
                look = next(filter(None, (self.material(f'materials/{p}/{name}.vmt') for p in paths)), {})
                part = dict(
                    triangles=np.array(triangles).reshape(-1, 3),
                    material=name,
                    base=self.picture(look.get('$basetexture'), folder),
                    bump=self.picture(look.get('$bumpmap'), folder),
                    alpha='$alphatest' in look or '$translucent' in look,
                    glow='$selfillum' in look,
                )
                kind, eye = ints('2i', data, mesh + 24)
                if kind == 1 and '$iris' in look:
                    part.update(iris=self.picture(look['$iris'], folder), iris_uv=self.iris(model + eyes_at + eye * 172, position, world))
                out.append(part)
        return out

    def iris(self, eye, position, world):
        """The game draws irises in a shader: project them forward, turned at most 28° from the head."""
        data, bone = self.data, world[ints('i', self.data, eye + 4)[0]]
        centre = bone[:3, :3] @ np.array(ints('3f', data, eye + 8)) + bone[:3, 3]
        up = bone[:3, :3] @ np.array(ints('3f', data, eye + 28))
        head = unit(bone[:3, :3] @ np.array(ints('3f', data, eye + 40)))
        goal = np.array([math.cos(math.radians(4)), 0, math.sin(math.radians(4))])
        angle = math.degrees(math.acos(np.clip(head @ goal, -1, 1)))
        look = unit(head + (goal - head) * min(1, 28 / max(angle, 1e-3)))
        right = unit(np.cross(look, up))
        look = unit(look + ints('f', data, eye + 20)[0] * right)
        right = unit(np.cross(look, up))
        up = unit(np.cross(right, look))
        scale = ints('f', data, eye + 60)[0]
        away = position - centre
        return np.c_[-(away @ right) * scale + .5, -(away @ up) * scale + .5]


def posed(game, folder, model, animation=None, held=(), skin=0, frame=6):
    """Meshes of a model in one frame of an animation, with what it holds in its hand."""
    body = Model(game, model)
    world = body.placed(body.pose(animation, frame) if animation else None)
    bones = {b['name']: w for b, w in zip(body.bones, world)}
    out = [body.mesh(world, folder, skin)]
    for name in held:
        weapon = Model(game, name if '/' in name else f'models/weapons/w_{name}.mdl')
        out.append(weapon.mesh(weapon.placed(held_by=bones), folder))
    return out
