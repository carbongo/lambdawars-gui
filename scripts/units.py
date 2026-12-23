"""Extract Rebel and Combine unit data, portraits and voice lines from an installed Lambda Wars.

Usage: python3 scripts/units.py <Lambda Wars folder>
Writes src/data/units.ts, src/assets/units/<id>.png and public/sfx/units/<line>.ogg. Needs Pillow and ffmpeg.
"""
import array
import ast
import re
import shutil
import subprocess
import sys
import warnings
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent / 'render'))
from game import Game, texture  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT_TS = ROOT / 'src/data/units.ts'
OUT_IMG = ROOT / 'src/assets/units'
OUT_SFX = ROOT / 'public/sfx/units'
PORTRAIT_MAX = 256
PNG_BUDGET = 40_000

FACTIONS = {'rebels': 'FactionRebelsInfo', 'combine': 'FactionCombineInfo'}
RESOURCE_LABELS = {'requisition': 'Requisition', 'power': 'Power', 'scrap': 'Scrap', 'kills': 'Kills'}
SKIP_ABILITIES = {
    'cancel', 'attackmove', 'holdposition', 'patrol', 'garrison', 'ungarrisonall', 'mountturret',
    'noattack', 'allowattack', 'rallypoint', 'switch_formation',
}
# The game names both Partisans the same.
NAME_OVERRIDES = {'unit_rebel_partisan_molotov': 'Partisan (Molotov)'}
# Bullet damage lives in the game's C++ code (hl2wars_gamerules.cpp, AddAmmoType).
AMMO_DAMAGE = {'smg1': 4, 'pistol': 5, 'ar2': 8}
# A beam that deals its damage every 0.1 s.
BEAMS = {'stalker': dict(damage=1, rate=10)}
ARMOUR_WORDS = {'light': 'Light', 'medium': 'Medium', 'heavy': 'Heavy', 'synth': 'Synth', 'creature': 'Creature',
                'metal': 'Metal', 'mechanic': 'Machine'}
# Units drawn as women in scripts/render/pictures.py.
WOMEN = {'rebel-scout', 'rebel-saboteur', 'rebel-medic'}
# These say nothing when selected in the game, so they get the noises they make in a fight.
NOISES = {
    'manhack': ['npc/manhack/mh_blade_snick1.wav', 'npc/manhack/bat_away.wav', 'npc/manhack/grind1.wav'],
    'rollermine': [f'npc/roller/mine/rmine_{n}.wav' for n in ('chirp_quest1', 'chirp_answer1', 'taunt1', 'taunt2')],
}
RADIO_CLICK = re.compile(r'/vo/(on|off)\d')
LOUDNESS, PEAK = -19, -1.5
# Attribute names that classify a unit's body rather than its attack.
ARMOUR = {'light', 'medium', 'heavy', 'large', 'creature', 'synth', 'metal', 'mechanic', 'building', 'defence'}
# Hand-written: the game has no role field.
ROLES = {
    'rebel-engineer': 'Builder', 'rebel-scout': 'Scout', 'rebel-partisan': 'Light infantry',
    'rebel-partisan-molotov': 'Light infantry', 'rebel': 'Infantry', 'rebel-sg': 'Infantry', 'rebel-ar2': 'Infantry',
    'rebel-medic': 'Support', 'rebel-veteran': 'Marksman', 'rebel-saboteur': 'Specialist',
    'rebel-flamer': 'Heavy infantry', 'rebel-heavy': 'Heavy infantry', 'rebel-rpg': 'Anti-armour',
    'rebel-tau': 'Anti-armour', 'vortigaunt': 'Specialist', 'dog': 'Heavy',
    'stalker': 'Builder', 'combine-citizen': 'Scout', 'metropolice': 'Light infantry',
    'metropolice-smg1': 'Light infantry', 'metropolice-riot': 'Melee', 'combine': 'Infantry', 'combine-sg': 'Infantry',
    'combine-ar2': 'Infantry', 'combine-elite': 'Elite infantry', 'combine-heavy': 'Heavy infantry',
    'combine-sniper': 'Marksman', 'scanner': 'Scout', 'clawscanner': 'Support', 'manhack': 'Drone',
    'rollermine': 'Machine', 'hunter': 'Synth', 'crab-synth': 'Synth', 'mortar-synth': 'Artillery', 'strider': 'Synth',
}
# Hand-written counters, used where the damage bonuses in the game data give none.
COUNTERS = {
    'rebel-ar2': (['combine', 'combine-sg', 'metropolice'], None),
    'rebel-partisan-molotov': (['metropolice-riot', 'combine', 'combine-sg'], None),
    'vortigaunt': (['combine', 'combine-ar2', 'metropolice'], None),
    'dog': (['hunter', 'combine-elite', 'crab-synth'], ['strider', 'hunter', 'mortar-synth']),
    'combine-ar2': (['rebel', 'rebel-sg', 'rebel-medic'], None),
    'combine-citizen': (['rebel-engineer', 'rebel-scout'], None),
    'stalker': (['rebel-scout', 'rebel-engineer'], None),
    'metropolice-riot': (['rebel-partisan', 'rebel-partisan-molotov', 'rebel-scout'], None),
    'scanner': (['rebel-saboteur', 'rebel-scout'], None),
    'clawscanner': (['rebel', 'rebel-partisan', 'rebel-sg'], None),
    'manhack': (['rebel-partisan', 'rebel-scout', 'rebel-engineer'], ['rebel-sg', 'rebel-flamer', 'rebel-heavy']),
    'rollermine': (['rebel-partisan', 'rebel-engineer', 'rebel-scout'], None),
    'hunter': (['rebel', 'rebel-sg', 'rebel-ar2'], None),
    'crab-synth': (['rebel', 'rebel-partisan', 'rebel-heavy'], None),
    'mortar-synth': (['rebel-heavy', 'rebel-tau', 'rebel-veteran'], None),
    'strider': (['rebel', 'rebel-partisan', 'vortigaunt'], None),
}


class Cls:
    def __init__(self, name, bases, path, node):
        self.name, self.bases, self.path, self.node = name, bases, path, node
        self.attrs, self.nested, self.entity = {}, {}, None


def literal(node):
    try:
        return ast.literal_eval(node)
    except Exception:
        if isinstance(node, ast.Dict):
            out = {}
            for k, v in zip(node.keys, node.values):
                try:
                    val = literal(v)
                    if val is not None:
                        out[ast.literal_eval(k)] = val
                except Exception:
                    pass
            return out
        if isinstance(node, ast.Call) and getattr(node.func, 'id', '') == 'set' and node.args:
            return literal(node.args[0])
        if isinstance(node, ast.Call) and getattr(node.func, 'id', '') == 'SubMenu':
            return {k.arg: literal(k.value) for k in node.keywords}
        if isinstance(node, ast.Call) and (base_name(node.func) or '').endswith('Field'):
            return next((literal(k.value) for k in node.keywords if k.arg == 'value'), None)
        return None


def ability_names(abilities):
    for v in (abilities or {}).values():
        if isinstance(v, str):
            yield v
        elif isinstance(v, dict):
            yield from ability_names(v.get('abilities'))


def base_name(node):
    if isinstance(node, ast.Name):
        return node.id
    if isinstance(node, ast.Attribute):
        return node.attr
    return None


def collect(src, path, registry):
    tree = ast.parse(src)

    def visit_class(node, outer=None):
        c = Cls(node.name, [b for b in map(base_name, node.bases) if b], path, node)
        for d in node.decorator_list:
            if isinstance(d, ast.Call) and getattr(d.func, 'id', '') == 'entity' and d.args:
                c.entity = literal(d.args[0])
        for stmt in node.body:
            if isinstance(stmt, ast.Assign) and len(stmt.targets) == 1 and isinstance(stmt.targets[0], ast.Name):
                v = literal(stmt.value)
                if v is not None:
                    c.attrs[stmt.targets[0].id] = v
            elif isinstance(stmt, ast.ClassDef):
                c.nested[stmt.name] = visit_class(stmt, c)
            elif isinstance(stmt, ast.If):  # `if isserver:` blocks
                for s in stmt.body + stmt.orelse:
                    if isinstance(s, ast.ClassDef):
                        c.nested[s.name] = visit_class(s, c)
        return c

    for node in tree.body:
        nodes = [node] if isinstance(node, ast.ClassDef) else []
        if isinstance(node, ast.If):
            nodes = [n for n in node.body + node.orelse if isinstance(n, ast.ClassDef)]
        for n in nodes:
            registry.setdefault(n.name, []).append(visit_class(n))


class Model:
    def __init__(self, game):
        self.classes = {}
        for f in game.packs[0].files:
            if f.startswith(('python/wars_game/', 'python/core/')) and f.endswith('.py'):
                collect(game.read(f).decode('utf-8', 'replace'), f, self.classes)
        self.infos, self.entities = {}, {}
        for group in self.classes.values():
            for c in group:
                if c.entity:
                    self.entities[c.entity] = c
                if 'name' in c.attrs and isinstance(c.attrs['name'], str):
                    self.infos.setdefault(c.attrs['name'], c)

    def lookup(self, name, near=None):
        group = self.classes.get(name, [])
        for c in group:
            if near and c.path == near:
                return c
        return group[0] if group else None

    def resolve(self, c, seen=None):
        seen = seen or set()
        if id(c) in seen:
            return {}, {}
        seen.add(id(c))
        attrs, nested = {}, {}
        for b in reversed(c.bases):
            bc = self.lookup(b, c.path)
            if bc:
                a, n = self.resolve(bc, seen)
                attrs.update(a)
                nested.update(n)
        attrs.update(c.attrs)
        nested.update(c.nested)
        return attrs, nested

    def info(self, name):
        c = self.infos.get(name)
        return (c, *self.resolve(c)) if c else (None, {}, {})


def load_tokens(path):
    raw = path.read_bytes()
    text = raw.decode('utf-16') if raw[:2] in (b'\xff\xfe', b'\xfe\xff') else raw.decode('utf-8', 'replace')
    return {k.lower(): v for k, v in re.findall(r'^\s*"([^"]+)"\s+"((?:[^"\\]|\\.)*)"', text, re.M)}


def first_costs(costs):
    if costs and isinstance(costs[0], list):
        costs = next((alt for alt in costs if all(r != 'kills' for r, _ in alt)), costs[0])
    return {RESOURCE_LABELS.get(r, r.title()): n for r, n in costs or []}


def ability_attack(model, unit_cls):
    """The attack of a unit whose class says `attacks = SomeAttack`."""
    node = next((s.value for s in unit_cls.node.body if isinstance(s, ast.Assign)
                 and getattr(s.targets[0], 'id', '') == 'attacks'), None)
    name = base_name(node) if isinstance(node, ast.Name) else None
    if not name:
        entity = model.entities.get(model.resolve(unit_cls)[0].get('cls_name'))
        name = 'MolotovAttack' if entity and 'Molotov' in entity.name else None
    attack = name and model.lookup(name)
    if not attack:
        return None
    attrs, _ = model.resolve(attack)
    speed = next((s.value for s in attack.node.body if isinstance(s, ast.Assign)
                  and getattr(s.targets[0], 'id', '') == 'attackspeed'), None)
    if isinstance(speed, ast.Attribute):
        attrs['attackspeed'] = model.resolve(model.lookup(speed.value.id))[0][speed.attr]
    return attrs


def rate_of(a):
    """Shots per second, pauses between bursts included."""
    gap = a.get('attackspeed')
    if not gap:
        return None
    if a.get('usesbursts'):
        burst, rest = (a['minburst'] + a['maxburst']) / 2, (a['minresttime'] + a['maxresttime']) / 2
        return burst / (burst * gap + rest)
    return 1 / gap


def ammo_damage(game, weapon):
    script = game.folder / f'lambdawars/scripts/{weapon}.txt'
    ammo = re.search(r'"primary_ammo"\s+"([^"]+)"', script.read_text('latin1'))
    return AMMO_DAMAGE.get(ammo[1].lower()) if ammo else None


def attacks_of(game, model, unit_cls, attrs, nested):
    out = []

    def add(kind, a, damage):
        out.append(dict(kind=kind, damage=damage or None, range=a.get('maxrange'), rate=rate_of(a),
                        attributes=a.get('attributes') or []))

    for wname in attrs.get('weapons') or []:
        w = model.entities.get(wname)
        p = w and model.resolve(w)[1].get('AttackPrimary')
        if p:
            pa, _ = model.resolve(p)
            add(wname, pa, pa.get('damage') or ammo_damage(game, wname))
    for key in ('AttackMelee', 'AttackRange'):
        a = nested.get(key)
        if a:
            aa, _ = model.resolve(a)
            if aa.get('damage'):
                add(key, aa, aa['damage'])
    if not out and (a := ability_attack(model, unit_cls)):
        add('ability', a, a.get('damage'))
    return out


def modifiers(model):
    """attribute name -> (dmgmodifiers keys, dmgrecvmodifiers keys) as bonus factors."""
    mods = {}
    for c in model.infos.values():
        if not c.path.endswith('attributes.py'):
            continue
        name = c.attrs['name']
        mods[name] = {'out': {}, 'in': {}}
        for field, slot in (('dmgmodifiers', 'out'), ('dmgrecvmodifiers', 'in')):
            node = next((s.value for s in c.node.body if isinstance(s, ast.Assign)
                         and getattr(s.targets[0], 'id', '') == field), None)
            if isinstance(node, ast.Dict):
                for k, v in zip(node.keys, node.values):
                    if isinstance(v, ast.Call) and v.args:
                        fn, arg = base_name(v.func), literal(v.args[0])
                        mods[name][slot][literal(k)] = (fn, arg)
    return mods


def matchup_score(attack_attrs, target_attrs, mods):
    """>0 when the attack gets bonus damage vs the target, <0 when it is resisted."""
    score = 0.0
    for a in attack_attrs:
        for t in target_attrs:
            fn, v = mods.get(a, {}).get('out', {}).get(t, (None, None))
            if fn == 'ConstantBonusDamage':
                score += v / 10
            elif fn == 'ScaleBonusDamage':
                score += (v - 1) * 2
            fn, v = mods.get(t, {}).get('in', {}).get(a, (None, None))
            if fn == 'ScaleBonusDamage':
                score += (v - 1) * 2
            elif fn == 'ConstantBonusDamage':
                score += v / 10
    return score


def walk_faction(model, faction_cls):
    fc = model.lookup(faction_cls)
    fattrs, _ = model.resolve(fc)
    start = [fattrs['startbuilding'], fattrs['startunit']]
    seen, producers, queue = set(), {}, list(start)
    while queue:
        name = queue.pop()
        if name in seen or name in SKIP_ABILITIES:
            continue
        seen.add(name)
        c, attrs, _ = model.info(name)
        if not c:
            continue
        for sub in ability_names(attrs.get('abilities')):
            if '/buildings/' in c.path and sub.startswith('unit_'):
                producers.setdefault(sub, []).append(name)
            queue.append(sub)
    units = [n for n in seen if (c := model.infos.get(n)) and c.path.startswith('python/wars_game/units/')]
    return units, producers


def portrait(game, image_name, dest):
    data = game.read(f"materials/{re.sub(r'[.]vmt$', '', image_name.lower())}.vtf")
    if not data:
        return False
    img = texture(data)
    bbox = img.getchannel('A').getbbox()
    if bbox:
        img = img.crop(bbox)
    img.thumbnail((PORTRAIT_MAX, PORTRAIT_MAX), Image.LANCZOS)
    img.save(dest, optimize=True)
    if dest.stat().st_size > PNG_BUDGET:
        img.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG).save(dest, optimize=True)
    return True


def sound_scripts(game):
    text = re.sub(r'//.*', '', (game.folder / 'lambdawars/scripts/unit_sounds.txt').read_text('latin1'))
    blocks = re.findall(r'"([^"]+)"\s*\{((?:[^{}]|\{[^{}]*\})*)\}', text)
    return {name.lower(): [w.lower().replace('\\', '/').lstrip(')*#@>^<!') for w in re.findall(r'"wave"\s+"([^"]+)"', body)]
            for name, body in blocks}


def voice(uid, attrs, scripts):
    """What the unit says when it is selected, sent somewhere or told to attack."""
    end = '_f' if uid in WOMEN else ''
    waves = NOISES.get(uid) or [w for order in ('select', 'move', 'attack')
                                for w in scripts.get(attrs.get(f'sound_{order}{end}') or '', [])]
    return list(dict.fromkeys(w for w in waves if not RADIO_CLICK.search('/' + w)))


def line_name(wave):
    parts = [p for p in wave.removesuffix('.wav').split('/') if p not in ('npc', 'vo')]
    return '-'.join(parts).replace('_', '-')


def write_line(game, wave):
    """Saves a line at the same loudness as every other one."""
    data = game.read(f'sound/{wave}')
    if not data:
        return False
    raw = ['-f', 's16le', '-ar', '22050', '-ac', '1']
    ffmpeg = ['ffmpeg', '-v', 'error', '-y']
    samples = array.array('h', subprocess.run([*ffmpeg, '-i', '-', *raw, '-'], input=data, capture_output=True, check=True).stdout)
    peak = max(map(abs, samples))
    loud = [x * x for x in samples if abs(x) > peak / 50]
    gain = min(10 ** (LOUDNESS / 20) * 32768 / (sum(loud) / len(loud)) ** 0.5, 10 ** (PEAK / 20) * 32768 / peak)
    subprocess.run([*ffmpeg, *raw, '-i', '-', '-c:a', 'libopus', '-b:a', '40k', '-map_metadata', '-1',
                    OUT_SFX / f'{line_name(wave)}.ogg'],
                   input=array.array('h', (int(x * gain) for x in samples)).tobytes(), check=True)
    return True


def ts_id(name):
    return re.sub(r'^unit_', '', name).replace('_', '-')


def camel(s):
    parts = s.split('-')
    return parts[0] + ''.join(p.title() for p in parts[1:])


def main():
    warnings.filterwarnings('ignore', category=SyntaxWarning)
    game = Game(sys.argv[1])
    model = Model(game)
    scripts = sound_scripts(game)
    tokens = load_tokens(game.folder / 'lambdawars/resource/lambdawars_english.txt')
    mods = modifiers(model)

    def loc(key):
        if isinstance(key, str) and key.startswith('#'):
            return tokens.get(key[1:].lower())
        return key

    def abilities_of(attrs):
        found = []
        for a in ability_names(attrs.get('abilities')):
            if a not in SKIP_ABILITIES and not a.startswith(('destroyhq_', 'build_')):
                ac, aa, _ = model.info(a)
                if not ac or '/buildings/' in ac.path or a == 'menuup':
                    continue
                label = loc(aa.get('displayname'))
                label = label and label.rstrip('.')
                if label and label not in found:
                    found.append(label)
        return found

    def made_at(buildings):
        return sorted({loc(model.info(b)[1].get('displayname')) for b in buildings} - {None})

    def stats(attrs, producers, costs):
        entity = model.entities.get(attrs.get('cls_name'))
        speed = attrs.get('maxspeed') or entity and model.resolve(entity)[0].get('maxspeed')
        return dict(cost=costs, population=attrs.get('population', 1), health=attrs.get('health'),
                    speed=speed, vision=attrs.get('viewdistance'), abilities=abilities_of(attrs), producedAt=made_at(producers))

    def in_overrun(name, usual):
        """What differs in Overrun, or None when the unit cannot be had there."""
        c, attrs, _ = model.info(f'overrun_{name}')
        shops = [b for b in ('overrun_build_reb_hq', 'overrun_build_comb_hq')
                 if f'overrun_{name}' in ability_names(model.info(b)[1].get('abilities'))]
        if not c or not shops:
            return None
        there = stats(attrs, shops, {RESOURCE_LABELS[r]: n for r, n in attrs.get('costs')})
        return {k: v for k, v in there.items() if v != usual[k]}

    OUT_IMG.mkdir(parents=True, exist_ok=True)
    shutil.rmtree(OUT_SFX, ignore_errors=True)
    OUT_SFX.mkdir(parents=True)
    said = {}
    units = []
    for faction, fcls in FACTIONS.items():
        names, producers = walk_faction(model, fcls)
        for name in sorted(names, key=lambda n: (sum(first_costs(model.info(n)[1].get('costs')).values()), n)):
            c, attrs, nested = model.info(name)
            display = NAME_OVERRIDES.get(name) or loc(attrs.get('displayname'))
            if not display or name not in producers:
                continue
            uid = ts_id(name)
            if not portrait(game, attrs.get('image_name', ''), OUT_IMG / f'{uid}.png'):
                print('no portrait for', name, file=sys.stderr)
                continue
            lines = voice(uid, attrs, scripts)
            for wave in lines:
                if wave not in said:
                    said[wave] = write_line(game, wave)
            usual = stats(attrs, producers[name], first_costs(attrs.get('costs')))
            units.append(dict(
                usual, id=uid, name=display, faction=faction, description=loc(attrs.get('description')),
                armour=[a for a in attrs.get('attributes') or [] if a in ARMOUR],
                attacks=attacks_of(game, model, c, attrs, nested),
                overrun=in_overrun(name, usual), voice=[line_name(w) for w in lines if said[w]],
            ))

    for u in units:
        attack_attrs = {a for atk in u['attacks'] for a in atk['attributes']}
        enemies = [e for e in units if e['faction'] != u['faction']]
        good = sorted(enemies, key=lambda e: -matchup_score(attack_attrs, e['armour'], mods))
        bad = sorted(enemies, key=lambda e: -matchup_score(
            {a for atk in e['attacks'] for a in atk['attributes']}, u['armour'], mods))
        u['strongAgainst'] = [e['id'] for e in good if matchup_score(attack_attrs, e['armour'], mods) > 0.5][:3]
        u['weakAgainst'] = [e['id'] for e in bad if matchup_score(
            {a for atk in e['attacks'] for a in atk['attributes']}, u['armour'], mods) > 0.5][:3]

    hand = []
    for u in units:
        strong, weak = COUNTERS.get(u['id'], (None, None))
        if strong and not u['strongAgainst']:
            u['strongAgainst'] = strong
            hand.append(u['id'])
        if weak and not u['weakAgainst']:
            u['weakAgainst'] = weak
            hand.append(u['id'])
    write_ts(units, sorted(set(hand)))


def main_attack(u):
    """The weapon the unit holds: the last one it is given, or the one that reaches furthest."""
    weapons = [a for a in u['attacks'] if a['kind'].startswith(('weapon', 'wars_weapon'))]
    atk = weapons[-1] if weapons else max(u['attacks'], key=lambda a: a['range'] or 0, default=None)
    if not atk:
        return None
    shown = {**atk, **BEAMS.get(u['id'], {})}
    return {k: round(shown[k], 2) for k in ('damage', 'rate', 'range') if shown[k] is not None}


def armour_word(u):
    return next((word for key, word in ARMOUR_WORDS.items() if key in u['armour']), None)


def js(v):
    if isinstance(v, str):
        return "'" + v.replace('\\', '\\\\').replace("'", "\\'") + "'"
    if isinstance(v, (int, float)):
        return str(int(v)) if float(v).is_integer() else str(v)
    if isinstance(v, list):
        return '[' + ', '.join(js(x) for x in v) + ']'
    if isinstance(v, dict):
        if not v:
            return '{}'
        return '{ ' + ', '.join(f'{k if re.match(r"^[A-Za-z_]\w*$", k) else js(k)}: {js(x)}' for k, x in v.items()) + ' }'
    return 'undefined'


def write_ts(units, hand):
    lines = [
        '// Generated by scripts/units.py from the game files. Hand-written: role, and counters for '
        + ', '.join(hand) + '; other counters come from damage bonuses.',
        '',
    ]
    for u in units:
        lines.append(f"import {camel(u['id'])} from '../assets/units/{u['id']}.png'")
    lines += [
        '',
        "export type UnitFaction = 'rebels' | 'combine'",
        '',
        'export interface Unit {',
        '  id: string',
        '  name: string',
        '  faction: UnitFaction',
        '  role: string',
        '  description: string',
        '  /** resource label -> amount */',
        '  cost: Record<string, number>',
        '  population: number',
        '  health: number',
        "  /** rate: hits per second; range and vision: the game's own distance units */",
        '  attack?: { damage?: number; rate?: number; range: number }',
        '  armour: string',
        '  speed: number',
        '  vision: number',
        '  abilities: string[]',
        '  producedAt: string[]',
        '  strongAgainst: string[]',
        '  weakAgainst: string[]',
        '  portrait: string',
        '  /** key in `voices` */',
        '  voice: string',
        '  /** what differs in Overrun; missing when the unit cannot be had there */',
        "  overrun?: Partial<Pick<Unit, 'cost' | 'population' | 'health' | 'speed' | 'vision' | 'abilities' | 'producedAt'>>",
        '}',
        '',
    ]
    voices = {}
    for u in units:
        u['voice'] = voices.setdefault(tuple(u['voice']), u['id'])
    lines += ['/** What a unit says: files in public/sfx/units. */', 'export const voices: Record<string, string[]> = {']
    lines += [f'  {js(key)}: {js(list(said))},' for said, key in voices.items()]
    lines += ['}', '', 'export const units: Unit[] = [']
    for u in units:
        role = ROLES.get(u['id'], 'Infantry')
        fields = dict(id=u['id'], name=u['name'], faction=u['faction'], role=role,
                      description=u['description'] or '', cost=u['cost'], population=u['population'],
                      health=u['health'], attack=main_attack(u), armour=armour_word(u), speed=u['speed'],
                      vision=u['vision'], abilities=u['abilities'],
                      producedAt=u['producedAt'], strongAgainst=u['strongAgainst'], weakAgainst=u['weakAgainst'],
                      voice=u['voice'], overrun=u['overrun'])
        lines.append('  {')
        for k, v in fields.items():
            if v is not None:
                lines.append(f'    {k}: {js(v)},')
        lines.append(f"    portrait: {camel(u['id'])},")
        lines.append('  },')
    lines.append(']')
    OUT_TS.write_text('\n'.join(lines) + '\n')


if __name__ == '__main__':
    main()
