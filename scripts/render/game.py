"""Reads files and textures out of an installed Lambda Wars."""
import io
import struct
from pathlib import Path

from PIL import Image

PACKS = ('lambdawars', 'swarm', 'swarm_base', 'platform')
BLOCKS = {13: (b'DXT1', 8), 20: (b'DXT1', 8), 14: (b'DXT3', 16), 15: (b'DXT5', 16)}
RAW = {0: 'RGBA', 1: 'ABGR', 2: 'RGB', 3: 'BGR', 12: 'BGRA', 16: 'BGRX'}


class Pack:
    def __init__(self, path):
        self.path = path
        self.files = {}
        data = path.read_bytes()
        _, version, tree = struct.unpack_from('<III', data)
        at = head = 12 if version == 1 else 28

        def text():
            nonlocal at
            end = data.index(b'\0', at)
            found = data[at:end].decode('latin1')
            at = end + 1
            return found

        while ext := text():
            while folder := text():
                while name := text():
                    _, small, archive, offset, length, _ = struct.unpack_from('<IHHIIH', data, at)
                    at += 18
                    self.files[f'{folder}/{name}.{ext}'.lower()] = (archive, offset, length, data[at:at + small])
                    at += small
        self.data_start = head + tree

    def read(self, name):
        archive, offset, length, start = self.files[name]
        path = self.path
        if archive == 0x7FFF:
            offset += self.data_start
        else:
            path = path.with_name(path.name.replace('_dir.vpk', f'_{archive:03d}.vpk'))
        with path.open('rb') as f:
            f.seek(offset)
            return start + f.read(length)


class Game:
    def __init__(self, folder):
        self.folder = Path(folder)
        packs = [self.folder / name / 'pak01_dir.vpk' for name in PACKS]
        self.packs = [Pack(p) for p in packs if p.exists()]
        if not self.packs:
            raise SystemExit(f'No game files in {folder}: give the folder that holds lambdawars/pak01_dir.vpk')

    def read(self, name):
        name = '/'.join(part for part in name.lower().replace('\\', '/').split('/') if part)
        return next((p.read(name) for p in self.packs if name in p.files), None)


def texture(data):
    """The largest picture in a VTF, which is stored last."""
    width, height = struct.unpack_from('<HH', data, 16)
    kind = struct.unpack_from('<I', data, 52)[0]
    if kind in BLOCKS:
        code, block = BLOCKS[kind]
        size = max(1, (width + 3) // 4) * max(1, (height + 3) // 4) * block
        dds = b'DDS ' + struct.pack('<7I44x', 124, 0x81007, height, width, size, 0, 0)
        dds += struct.pack('<2I4s5I', 32, 4, code, 0, 0, 0, 0, 0) + struct.pack('<5I', 0x1000, 0, 0, 0, 0)
        return Image.open(io.BytesIO(dds + data[-size:])).convert('RGBA')
    order = RAW[kind]
    pixels = data[-width * height * len(order):]
    if order == 'ABGR':
        a, b, g, r = Image.frombytes('RGBA', (width, height), pixels).split()
        return Image.merge('RGBA', (r, g, b, a))
    mode = 'RGB' if len(order) == 3 else 'RGBA'
    return Image.frombytes(mode, (width, height), pixels, 'raw', order.replace('X', 'A')).convert('RGBA')
