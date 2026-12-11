# pip install vpk srctools Pillow
"""Extract Rebel and Combine unit data and portraits from an installed Lambda Wars.

Usage: python scripts/units.py <game folder (the one holding pak01_dir.vpk)>
Writes src/data/units.ts, src/assets/units/<id>.png and src/assets/art/swarm-keeper.jpg.
"""
import ast
import io
import re
import sys
import warnings
from pathlib import Path

import vpk
from PIL import Image
from srctools.vtf import VTF

ROOT = Path(__file__).resolve().parent.parent
OUT_TS = ROOT / 'src/data/units.ts'
OUT_IMG = ROOT / 'src/assets/units'
OUT_KEEPER = ROOT / 'src/assets/art/swarm-keeper.jpg'
KEEPER_PREVIEW = 'materials/vgui/keepermaps/testmap2.vtf'
PORTRAIT_MAX = 256
PNG_BUDGET = 40_000

FACTIONS = {'rebels': 'FactionRebelsInfo', 'combine': 'FactionCombineInfo'}
RESOURCE_LABELS = {'requisition': 'Requisition', 'power': 'Power', 'scrap': 'Scrap'}
SKIP_ABILITIES = {
    'cancel', 'attackmove', 'holdposition', 'patrol', 'garrison', 'ungarrisonall', 'mountturret',
    'noattack', 'allowattack', 'rallypoint', 'switch_formation',
}
# The game names both Partisans the same.
NAME_OVERRIDES = {'unit_rebel_partisan_molotov': 'Partisan (Molotov)'}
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
    def __init__(self, pak):
        self.classes = {}
        for f in pak:
            if f.startswith(('python/wars_game/', 'python/core/')) and f.endswith('.py'):
                collect(pak.get_file(f).read().decode('utf-8', 'replace'), f, self.classes)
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


def attacks_of(model, unit_cls, attrs, nested):
    out = []
    for wname in attrs.get('weapons') or []:
        w = model.entities.get(wname)
        if not w:
            continue
        _, wn = model.resolve(w)
        p = wn.get('AttackPrimary')
        if p:
            pa, _ = model.resolve(p)
            out.append(dict(kind='weapon', weapon=wname, damage=pa.get('damage'), range=pa.get('maxrange'),
                            rate=pa.get('attackspeed'), attributes=pa.get('attributes') or []))
    for key in ('AttackMelee', 'AttackRange'):
        a = nested.get(key)
        if a:
            aa, _ = model.resolve(a)
            if aa.get('damage'):
                out.append(dict(kind=key, damage=aa.get('damage'), range=aa.get('maxrange'),
                                rate=aa.get('attackspeed'), attributes=aa.get('attributes') or []))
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


def portrait(pak, image_name, dest):
    image_name = re.sub(r'\.vmt$', '', image_name.lower())
    for suffix in ('',):
        path = f'materials/{image_name}{suffix}.vtf'
        try:
            data = pak.get_file(path).read()
        except KeyError:
            continue
        img = VTF.read(io.BytesIO(data)).get().to_PIL().convert('RGBA')
        bbox = img.getchannel('A').getbbox()
        if bbox:
            img = img.crop(bbox)
        img.thumbnail((PORTRAIT_MAX, PORTRAIT_MAX), Image.LANCZOS)
        img.save(dest, optimize=True)
        if dest.stat().st_size > PNG_BUDGET:
            img.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG).save(dest, optimize=True)
        return True
    return False


def ts_id(name):
    return re.sub(r'^unit_', '', name).replace('_', '-')


def camel(s):
    parts = s.split('-')
    return parts[0] + ''.join(p.title() for p in parts[1:])


def plain_range(units):
    if units is None:
        return None
    if units <= 100:
        return 'melee'
    return 'short' if units < 600 else 'medium' if units < 900 else 'long'


def main():
    warnings.filterwarnings('ignore', category=SyntaxWarning)
    game = Path(sys.argv[1])
    pak = vpk.open(str(game / 'pak01_dir.vpk'))
    model = Model(pak)
    tokens = load_tokens(game / 'resource/lambdawars_english.txt')
    mods = modifiers(model)

    def loc(key):
        if isinstance(key, str) and key.startswith('#'):
            return tokens.get(key[1:].lower())
        return key

    OUT_IMG.mkdir(parents=True, exist_ok=True)
    units = []
    for faction, fcls in FACTIONS.items():
        names, producers = walk_faction(model, fcls)
        for name in sorted(names, key=lambda n: (sum(first_costs(model.info(n)[1].get('costs')).values()), n)):
            c, attrs, nested = model.info(name)
            display = NAME_OVERRIDES.get(name) or loc(attrs.get('displayname'))
            if not display or name not in producers:
                continue
            uid = ts_id(name)
            if not portrait(pak, attrs.get('image_name', ''), OUT_IMG / f'{uid}.png'):
                print('no portrait for', name, file=sys.stderr)
                continue
            abil = []
            for a in ability_names(attrs.get('abilities')):
                if a not in SKIP_ABILITIES and not a.startswith(('destroyhq_', 'build_')):
                    ac, aa, _ = model.info(a)
                    if not ac or '/buildings/' in ac.path or a == 'menuup':
                        continue
                    label = loc(aa.get('displayname'))
                    label = label and label.rstrip('.')
                    if label and label not in abil:
                        abil.append(label)
            body = [a for a in attrs.get('attributes') or [] if a in ARMOUR]
            units.append(dict(
                key=name, id=uid, name=display, faction=faction,
                description=loc(attrs.get('description')),
                armour=body, cost=first_costs(attrs.get('costs')),
                population=attrs.get('population', 1), health=attrs.get('health'),
                speed=attrs.get('maxspeed'), abilities=abil,
                producedAt=sorted({loc(model.info(b)[1].get('displayname')) for b in producers[name]} - {None}),
                attacks=attacks_of(model, c, attrs, nested),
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
    keeper = VTF.read(io.BytesIO(pak.get_file(KEEPER_PREVIEW).read())).get().to_PIL().convert('RGB')
    keeper.save(OUT_KEEPER, quality=82, optimize=True)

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
    for u in units:
        print(u['faction'], u['id'], u['name'], u['cost'], u['population'], u['health'], u['speed'],
              [(a.get('weapon') or a['kind'], a['damage'], a['range'], a['attributes']) for a in u['attacks']],
              u['armour'], u['producedAt'], u['abilities'], 'S:', u['strongAgainst'], 'W:', u['weakAgainst'],
              file=sys.stderr)


def attack_summary(u):
    atk = next((a for a in u['attacks'] if a['range'] and a['range'] > 100), None) or \
        next((a for a in u['attacks']), None)
    if not atk:
        return None
    rng = plain_range(atk['range'] or 0)
    text = 'Melee' if rng == 'melee' else f'Ranged, {rng} range'
    if atk['damage']:
        text += f", {js(atk['damage'])} damage per hit"
    return text


def js(v):
    if isinstance(v, str):
        return "'" + v.replace('\\', '\\\\').replace("'", "\\'") + "'"
    if isinstance(v, (int, float)):
        return str(int(v)) if float(v).is_integer() else str(v)
    if isinstance(v, list):
        return '[' + ', '.join(js(x) for x in v) + ']'
    if isinstance(v, dict):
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
        '  attack?: string',
        '  /** game units per second */',
        '  speed?: number',
        '  abilities: string[]',
        '  producedAt: string[]',
        '  strongAgainst: string[]',
        '  weakAgainst: string[]',
        '  portrait: string',
        '}',
        '',
        'export const units: Unit[] = [',
    ]
    for u in units:
        role = ROLES.get(u['id'], 'Infantry')
        fields = dict(id=u['id'], name=u['name'], faction=u['faction'], role=role,
                      description=u['description'] or '', cost=u['cost'], population=u['population'],
                      health=u['health'], attack=attack_summary(u), speed=u['speed'], abilities=u['abilities'],
                      producedAt=u['producedAt'], strongAgainst=u['strongAgainst'], weakAgainst=u['weakAgainst'])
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
