"""Copy Gromnica's sound effects from NightBrand.

Usage: python3 tools/copy_audio.py /path/to/wyprawa

Sound effects are copied as they are (Kenney and other CC0 packs, see
wyprawa/docs/ASSETY_UKLAD.md). They go to assets/audio/ under readable
names. Music has its own script, tools/petle.py.
"""

import os
import re
import shutil
import sys

O = 'Owlish/80-CC0-RPG-SFX/'
SFX = {
    'swing1': 'Sword Attack 1',
    'swing2': 'Sword Attack 2',
    'swing3': 'Sword Attack 3',
    'hit1': 'Sword Impact Hit 1',
    'hit2': 'Sword Impact Hit 2',
    'hit3': 'Sword Impact Hit 3',
    'parry1': 'Sword Parry 1',
    'parry2': 'Sword Parry 2',
    'block1': 'Sword Blocked 1',
    'block2': 'Sword Blocked 2',
    'hurt': 'Owlish/Impacts/hit.wav',
    'armor': 'kenney_armor',
    'step1': 'kenney_step1',
    'step2': 'kenney_step2',
    'step3': 'kenney_step3',
    'step4': 'kenney_step4',
    'step5': 'kenney_step5',
    'heal': O + 'spell_01.ogg',
    'roar1': O + 'creature_roar_01.ogg',
    'roar2': O + 'creature_roar_02.ogg',
    'roar3': O + 'creature_roar_03.ogg',
    'growl1': O + 'creature_monster_03.ogg',
    'growl2': O + 'creature_monster_04.ogg',
    'ehurt': O + 'creature_hurt_01.ogg',
    'edie': O + 'creature_die_01.ogg',
    'fireball': 'Fireball 1',
    'deflect': 'kenney_deflect',
    'summon': 'kenney_summon',
    'blast': 'kenney_blast',
    'quake': 'Owlish/Ambience/earthquake.wav',
    'gem': O + 'item_gem_02.ogg',
    'coins': O + 'item_coins_01.ogg',
    'ui': 'Owlish/UI/UI_001.wav',
    'back': 'kenney_back',
    'levelup': 'Level Up Snare',
}


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else '../wyprawa'
    gra = os.path.join(root, 'gra')
    src = open(os.path.join(root, 'zrodlo', 'main', '08_sprite_sheets.js'), encoding='utf-8').read()
    sfx_paths = dict(re.findall(r'"([^"]+)":"(assets/dzwieki/[0-9a-f]+\.mp3)"', src))
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'audio')
    os.makedirs(out, exist_ok=True)
    for name, key in SFX.items():
        shutil.copyfile(os.path.join(gra, sfx_paths[key]), os.path.join(out, name + '.mp3'))
    total = sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out))
    print(len(SFX), 'sounds,', round(total / 1e6, 1), 'MB with music')


if __name__ == '__main__':
    main()
