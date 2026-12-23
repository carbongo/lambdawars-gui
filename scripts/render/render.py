"""Renders the unit pictures from the game's own models in Blender, and the one-colour places behind them.

Usage: python3 scripts/render/render.py <game folder> [name…] [--only units|modes|places] [--out folder]
No name renders everything. Needs numpy, Pillow and Blender 5 (BLENDER=path); the sandbox place needs ffmpeg.
Full-size renders stay in .render/.
"""
import argparse
import os
import pickle
import shutil
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

from game import Game
from model import posed
from pictures import MODES, PLACES, UNITS

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / '.render'
BLENDER = os.environ.get('BLENDER') or shutil.which('blender') or '/Applications/Blender.app/Contents/MacOS/Blender'
UNIT_PIXELS, MODE_PIXELS, SAMPLES = 860, 1300, 40


def trimmed(image):
    return image.crop(image.getchannel('A').point(lambda v: 255 * (v > 8)).getbbox())


def render(shots, pixels, name):
    """One Blender per call: `shots` is a list of (file stem, Shot)."""
    jobs = [dict(meshes=WORK / f'{stem}.pkl', turn=s.turn, above=s.above, out=str(WORK / f'{stem}.png')) for stem, s in shots]
    listing = WORK / f'jobs-{name}.pkl'
    listing.write_bytes(pickle.dumps(dict(jobs=jobs, pixels=pixels, samples=SAMPLES)))
    script = Path(__file__).with_name('blender.py')
    run = subprocess.run([BLENDER, '-b', '-noaudio', '--python-exit-code', '1', '-P', script, '--', listing], capture_output=True, text=True)
    if run.returncode:
        raise SystemExit(run.stdout[-2000:] + run.stderr[-2000:])


def unit_picture(stem, out):
    image = trimmed(Image.open(WORK / f'{stem}.png'))
    scale = min(1, 760 / image.height, 620 / image.width)
    image = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
    image.save(out, quality=84, method=6, alpha_quality=88)


def mode_picture(stem, bust, out):
    image = trimmed(Image.open(WORK / f'{stem}.png'))
    if bust:
        image = trimmed(image.crop((0, 0, image.width, int(image.height * .6))))
    image.thumbnail((900, 800), Image.LANCZOS)
    image.save(out, quality=84, method=6)


def video_frame(path):
    out = WORK / 'frame-%02d.png'
    seconds = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]))
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', path, '-vf', f'fps=14/{seconds}', '-frames:v', '6', out], check=True)
    return str(out) % 6


def place_picture(place, game, out):
    source = (ROOT if place.picture.startswith('src/') else game.folder) / place.picture
    image = Image.open(video_frame(source) if source.suffix == '.bik' else source).convert('RGB')
    image = image.crop(tuple(int(share * side) for share, side in zip(place.crop, image.size * 2)))
    width, height = (int(side * 1.1) for side in place.size)
    scale = max(width / image.width, height / image.height)
    image = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
    left, top = (image.width - width) // 2, (image.height - height) // 2
    image = image.crop((left, top, left + width, top + height)).filter(ImageFilter.GaussianBlur(place.blur))

    # Even out the light so that every place has the same middle tone, then dye it: dark, colour, light.
    grey = np.asarray(image.convert('L')).astype(float)
    low, high = np.percentile(grey, (1, 99))
    grey = np.clip((grey - low) / (high - low), 0, 1)
    grey **= np.clip(np.log(.4) / np.log(np.clip(np.median(grey), .04, .96)), .45, 2.4)
    colour = np.array([int(place.colour[i:i + 2], 16) for i in (1, 3, 5)], float)
    dark = colour * .16 + np.array([17, 17, 15]) * .6
    light = colour * .62 + np.array([255, 244, 225]) * .38
    middle, t = colour * 1.02, grey[..., None]
    dyed = np.where(t < .5, dark + (middle - dark) * t * 2, middle + (light - middle) * (t * 2 - 1))
    Image.fromarray(np.clip(dyed, 0, 255).astype('uint8')).save(out, quality=80, method=6)


def main():
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument('game')
    ask.add_argument('names', nargs='*')
    ask.add_argument('--only', choices=('units', 'modes', 'places'))
    ask.add_argument('--out', type=Path, default=ROOT / 'src/assets')
    args = ask.parse_args()

    def chosen(kind, table):
        if args.only not in (None, kind):
            return {}
        return {k: v for k, v in table.items() if not args.names or k in args.names}

    units, modes, places = chosen('units', UNITS), chosen('modes', MODES), chosen('places', PLACES)
    missing = set(args.names) - {*units, *modes, *places}
    if missing:
        raise SystemExit(f'Unknown: {", ".join(sorted(missing))}')

    game = Game(args.game)
    (WORK / 'textures').mkdir(parents=True, exist_ok=True)
    figures, pictures = args.out / 'figures', args.out / 'modes'
    figures.mkdir(parents=True, exist_ok=True)
    pictures.mkdir(parents=True, exist_ok=True)

    unit_shots = [(f'unit-{k}', s) for k, s in units.items()]
    mode_shots = [(f'mode-{k}', s) for k, s in modes.items()]
    for stem, s in unit_shots + mode_shots:
        (WORK / f'{stem}.pkl').write_bytes(pickle.dumps(posed(game, WORK / 'textures', s.model, s.animation, s.held, s.skin)))
    batches = [(shots[i::2], pixels) for shots, pixels in ((unit_shots, UNIT_PIXELS), (mode_shots, MODE_PIXELS)) for i in range(2)]
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(lambda b: render(*b[1], b[0]) if b[1][0] else None, enumerate(batches)))
    with ThreadPoolExecutor(6) as pool:
        work = [pool.submit(unit_picture, f'unit-{k}', figures / f'{k}.webp') for k in units]
        work += [pool.submit(mode_picture, f'mode-{k}', s.bust, pictures / f'{k}-unit.webp') for k, s in modes.items()]
        work += [pool.submit(place_picture, p, game, pictures / f'{k}-scene.webp') for k, p in places.items()]
        for w in work:
            w.result()
    print(f'{len(units)} units, {len(modes)} mode units, {len(places)} places → {args.out}')


if __name__ == '__main__':
    main()
