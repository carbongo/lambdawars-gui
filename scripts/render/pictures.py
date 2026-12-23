"""What to render: change a pose, an angle or a crop here, then run render.py with its name."""
from typing import NamedTuple

HUMANS = 'models/humans/'
HELD = 'models/pg_props/pg_weapons/'
SOLDIER = 'models/combine_soldier.mdl'
AIM, MELEE, PISTOL = '@idle_angry_smg1', '@idle_angry_melee', '@pistol_idle'


class Shot(NamedTuple):
    model: str
    animation: str | None = None
    held: tuple = ()  # weapon names (models/weapons/w_<name>.mdl) or model paths
    turn: float = -45  # degrees, -45 faces the viewer
    above: float = 4  # camera height in degrees
    skin: int = 0
    bust: bool = False  # keep the upper 60 %


# src/assets/figures/<unit>.webp
UNITS = {
    'rebel-partisan': Shot(HUMANS + 'group01/male_02.mdl', AIM, ('smg1',)),
    'rebel-partisan-molotov': Shot(HUMANS + 'group01/male_06.mdl', MELEE, (HELD + 'pg_molotov.mdl',)),
    'rebel-scout': Shot(HUMANS + 'scouts/female_01.mdl', PISTOL, ('pistol',)),
    'rebel-engineer': Shot(HUMANS + 'group03/male_05_worker.mdl', MELEE, (HELD + 'pg_simple_hammer_w.mdl',)),
    'rebel': Shot(HUMANS + 'group03/male_07.mdl', AIM, ('smg1',)),
    'rebel-saboteur': Shot(HUMANS + 'group03/female_03.mdl', PISTOL, ('pistol',)),
    'rebel-medic': Shot(HUMANS + 'group03m/female_02.mdl', PISTOL, ('pistol',)),
    'rebel-sg': Shot(HUMANS + 'group03/male_04.mdl', AIM, ('shotgun',)),
    'rebel-ar2': Shot(HUMANS + 'group03/male_09.mdl', AIM, ('irifle',)),
    'rebel-flamer': Shot(HUMANS + 'group03/male_05_flamer.mdl', AIM),
    'rebel-heavy': Shot('models/rebel_heavy.mdl', AIM, ('models/weapons/rebel_heavy_gun.mdl',)),
    'rebel-veteran': Shot(HUMANS + 'veterans/male_01.mdl', AIM, ('crossbow',)),
    'rebel-tau': Shot('models/rebel_tau.mdl', AIM, ('tau_cannon',)),
    'rebel-rpg': Shot(HUMANS + 'group03/male_08.mdl', AIM, ('rocket_launcher',)),
    'vortigaunt': Shot('models/vortigaunt.mdl', '@actionidle'),
    'dog': Shot('models/dog.mdl', '@idle01', turn=-55),
    'combine-citizen': Shot(HUMANS + 'group01_combine/male_03.mdl', '@idle_subtle'),
    'manhack': Shot('models/manhack.mdl', '@fly', turn=-68, above=16),
    'metropolice': Shot('models/police.mdl', '@pistolidle1', ('pistol',)),
    'metropolice-riot': Shot('models/police_extended.mdl', '@batonangryidle1', ('stunbaton', HELD + 'pg_cp_shield_w.mdl')),
    'metropolice-smg1': Shot('models/police.mdl', '@smg1angryidle1', ('smg1',)),
    'scanner': Shot('models/combine_scanner.mdl', '@idle', turn=-62, above=8),
    'stalker': Shot('models/stalker.mdl', '@idle01', turn=-38),
    'combine': Shot(SOLDIER, '@combatidle1_smg1', ('smg1',)),
    'rollermine': Shot('models/roller_spikes.mdl', above=14),
    'clawscanner': Shot('models/shield_scanner.mdl', '@hoverclosed', turn=5, above=8),
    'combine-sg': Shot(SOLDIER, '@combatidle1_sg', ('shotgun',), skin=1),
    'combine-ar2': Shot(SOLDIER, '@combatidle1', ('irifle',)),
    'combine-sniper': Shot(SOLDIER, '@combatidle1', (HELD + 'pg_combine_sniper_w.mdl',)),
    'combine-heavy': Shot('models/combine_heavy.mdl', '@combatidle1_sg', ('combine_heavy_shotgun',)),
    'combine-elite': Shot('models/combine_super_soldier.mdl', '@combatidle1', ('irifle',)),
    'hunter': Shot('models/hunter.mdl', '@idle_planted', turn=-62, above=6),
    'mortar-synth': Shot('models/mortarsynth.mdl', above=6),
    'crab-synth': Shot('models/synth_crab.mdl', '@idle01', turn=-75, above=10),
    'strider': Shot('models/combine_strider.mdl', 'a_idle_high', turn=-62, above=2),
}

# src/assets/modes/<mode>-unit.webp
MODES = {
    'annihilation': Shot('models/combine_super_soldier.mdl', '@combatidle1', ('irifle',), bust=True),
    'quick-join': Shot('models/hunter.mdl', '@idle_planted', turn=-20),
    'browse': Shot('models/combine_scanner.mdl', '@idle', turn=-20, above=0),
    'host': Shot('models/structures/resistance/hq.mdl', turn=-20, above=22),
    'sandbox-mp': Shot('models/dog.mdl', '@idle01', turn=-20),
    'overrun': Shot('models/antlion.mdl', '@attack1', turn=-15, above=6),
    'team-vs-ai': Shot('models/combine_heavy.mdl', '@combatidle1_sg', ('combine_heavy_shotgun',), bust=True),
    'join-friends': Shot('models/barney.mdl', AIM, ('smg1',), bust=True),
    'skirmish': Shot(SOLDIER, '@combatidle1_smg1', ('smg1',), bust=True),
    'overrun-solo': Shot('models/zombie/classic.mdl', '@attacka', bust=True),
    'sandbox': Shot('models/vortigaunt.mdl', '@actionidle'),
    'keeper': Shot('models/antlion_guard.mdl', '@charge_loop', turn=-15, above=3),
    'radio-tower': Shot(HUMANS + 'group03/male_07.mdl', AIM, ('shotgun',), bust=True),
    'abandoned': Shot('models/headcrabclassic.mdl', '@jumpattack_broadcast', turn=-15, above=8),
    'valley': Shot('models/alyx.mdl', AIM, ('smg1',), bust=True),
    'waste': Shot('models/stalker.mdl', '@idle01', bust=True),
    'saves': Shot('models/roller.mdl', turn=0, above=8),
    'tutorial': Shot(HUMANS + 'group03/male_05_worker.mdl', '@idle_subtle', bust=True),
    'units': Shot('models/mortarsynth.mdl', turn=-20, above=6),
    'practice': Shot('models/police.mdl', '@batonangryidle1', ('stunbaton',), bust=True),
}


class Place(NamedTuple):
    picture: str
    crop: tuple  # left, top, right, bottom as shares of the picture
    colour: str
    size: tuple
    blur: float = 2.6


RUST, AMBER, BLUE, OLIVE, TEAL, VIOLET, BLOOD = '#a2431d', '#a96c0e', '#2d5c80', '#5f6a2b', '#2b665f', '#594176', '#7f2a23'
TALL, FIRST, SMALL, WIDE = (640, 730), (864, 730), (544, 355), (864, 355)
BRIEF, HALF, LOADING = (1164, 706), (777, 753), (1100, 620)
LINEUP = (1280, 552)

UI = 'lambdawars/ui/'
SLIDER = UI + 'viewport/img/media/slider%d.png'
MENU = UI + 'menu_next/app/images/bg%d.jpg'
MISSION = UI + 'menu_next/app/images/missionimg/sp_%s.png'
STORM = 'lambdawars/media/vortal_storm.bik'  # a video: its sixth frame of fourteen
MAP = 'src/assets/maps/%s.jpg'

# src/assets/modes/<place>-scene.webp
PLACES = {
    'annihilation': Place(MENU % 2, (.24, 0, .72, 1), RUST, TALL),
    'quick-join': Place(SLIDER % 1, (.05, .1, .95, .85), BLUE, SMALL),
    'browse': Place(MAP % 'hlw_city16', (.08, .15, .92, .7), TEAL, SMALL),
    'host': Place(SLIDER % 2, (.1, .12, 1, .85), AMBER, SMALL),
    'sandbox-mp': Place(SLIDER % 8, (.1, .04, .95, .68), VIOLET, SMALL),
    'overrun': Place(SLIDER % 5, (.15, .05, .85, .69), OLIVE, FIRST),
    'team-vs-ai': Place(MENU % 4, (.05, .2, .95, .9), BLUE, WIDE),
    'join-friends': Place(SLIDER % 3, (0, .03, 1, .64), AMBER, WIDE),
    'skirmish': Place(MENU % 1, (0, .22, .5, 1), BLUE, TALL),
    'overrun-solo': Place(SLIDER % 6, (.1, .06, .85, .7), BLOOD, SMALL),
    'sandbox': Place(STORM, (.12, .1, .88, .95), VIOLET, SMALL, 6),
    'keeper': Place(SLIDER % 9, (.17, .03, .83, .7), OLIVE, WIDE),
    'radio-tower': Place(MISSION % 'radio_tower', (.2, .04, .8, .95), RUST, TALL),
    'abandoned': Place(MISSION % 'abandoned', (.3, .36, 1, .9), BLOOD, SMALL),
    'valley': Place(MISSION % 'valley', (.04, .05, .96, .8), TEAL, SMALL),
    'waste': Place(MISSION % 'waste', (.1, .1, .75, .7), AMBER, SMALL, 5),
    'saves': Place(MENU % 1, (.42, .22, 1, .85), BLUE, SMALL),
    'tutorial': Place(MENU % 3, (.1, 0, .95, 1), AMBER, FIRST),
    'units': Place(MAP % 'hlw_synth', (.05, .2, .95, .75), BLUE, WIDE, 8),
    'practice': Place(MENU % 2, (.4, .45, 1, 1), RUST, WIDE),
    'wide-sp_radio_tower': Place(MISSION % 'radio_tower', (0, .02, 1, .95), RUST, BRIEF),
    'wide-sp_abandoned': Place(MISSION % 'abandoned', (0, .08, 1, .93), BLOOD, BRIEF),
    'wide-sp_valley': Place(MISSION % 'valley', (0, .02, 1, .95), TEAL, BRIEF),
    'wide-sp_waste': Place(MISSION % 'waste', (0, .05, 1, 1), AMBER, BRIEF),
    'side-rebels': Place(SLIDER % 3, (0, .03, 1, .64), RUST, HALF),
    'side-combine': Place(SLIDER % 1, (.05, .05, .95, .9), BLUE, HALF),
    'lineup-rebels': Place(SLIDER % 3, (0, .03, 1, .64), RUST, LINEUP),
    'lineup-combine': Place(SLIDER % 1, (0, .05, 1, .8), BLUE, LINEUP),
    'load-battle': Place(MENU % 2, (0, 0, 1, 1), RUST, LOADING),
    'load-waves': Place(SLIDER % 5, (.05, .03, .95, .69), OLIVE, LOADING),
    'load-lab': Place(SLIDER % 8, (0, .04, 1, .68), VIOLET, LOADING),
    'load-tutorial': Place(MENU % 3, (0, 0, 1, 1), AMBER, LOADING),
    'load-keeper': Place(SLIDER % 9, (.05, .03, .95, .7), OLIVE, LOADING),
}
