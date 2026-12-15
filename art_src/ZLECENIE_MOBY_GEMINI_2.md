# Gromnica: nowi wrogowie pozostałych krain (Gemini, Nano Banana)

Po Jurze i Pieninach (Krukarz, Halabardnik, Rusałka, Zbójnik, już w grze) zamawiamy **dwunastu kolejnych wrogów** dla sześciu krain. Każdy ma **16 klatek**, tak jak poprzednia czwórka. Kolejność klatek jest zawsze ta sama, bo gra na niej polega: 1–2 spoczynek, 3–6 chód, 7–9 pierwszy atak, 10–12 drugi atak, 13–14 ruch specjalny, 15 trafienie, 16 śmierć.

Prompty są po angielsku, bo generator lepiej ich słucha.

| Kraina | Wróg | Charakter w walce |
| --- | --- | --- |
| Tatry | **Płanetnik** | lata, chłoszcze liną, rzuca gradem, przywołuje piorun |
| Tatry | **Skalnik** | wolny olbrzym z granitu, miażdży pięściami, toczy się jak głaz, wywołuje obryw skał |
| Tatry | **Zamarznięty Juhas** | sztywny, zamach kijem z hakiem, ślizg po lodzie, mroźny oddech |
| Połoniny | **Dziad z lirą** | ślepy żebrak, cios kijem, sypie popiołem w oczy, gra pieśń żałobną wokół siebie |
| Połoniny | **Owczarz z watry** | przyciąga hakiem, zamiata ogniem pochodni, dmie w trembitę |
| Knieja | **Wilkołak** | szybki, cięcie pazurami, skok, wycie |
| Knieja | **Licho** | małe i zwinne, drapie, rzuca kamieniami, toczy się w kulę |
| Żupa | **Skarbnik** | duch kopalni, kilof, oślepiająca latarnia, zapada się w ziemię i wyłania obok |
| Żupa | **Solny Posąg** | żywy posąg z soli, cios mieczem, szarża barkiem, kolce z soli |
| Rozstaje | **Południca** | sierp, szybki doskok przez pole, krąg żaru wokół siebie |
| Rozstaje | **Pokutnik z krzyżem** | ciężki, uderza krzyżem z góry i z boku, biczuje się i twardnieje |
| Źródło | **Wodnik** | rzuca sieć, pluje wodą, nurkuje w kałużę i wyłania się obok |

## Jak pracować

Tak samo jak przy Krukarzu:

1. Wejdź na gemini.google.com i otwórz **nowy czat** dla każdej krainy. Wybierz tworzenie obrazów (Nano Banana).
2. Wklej **Prompt główny**. Poczekaj na „Ready”.
3. Dołącz zrzut krainy z tego folderu (`wzór Tatry.jpg`, `wzór Połoniny.jpg`, `wzór Knieja.jpg`, `wzór Żupa.jpg`, `wzór Rozstaje.jpg`, `wzór Źródło.jpg`) i wklej **wzór postaci**.
4. Gdy wygląd jest dobry, dołącz go i wklej **arkusz ruchu**.
5. Zapisz arkusz jako PNG w folderze **`Moby Gemini`**, nazwa jak w nawiasie przy wrogu (np. `planetnik_ruch.png`). Wzoru postaci nie trzeba zapisywać.
6. Możesz wrzucać kilka naraz. Napisz agentowi, które są gotowe.

Zalecana kolejność: **Tatry, Połoniny, Knieja, Żupa, Rozstaje, Źródło**. Tatry pierwsze, bo nie mają ani jednego własnego wroga.

Tło: **prawdziwa przezroczystość w PNG**. Jeśli Gemini uparcie maluje szachownicę, poproś o jednolitą purpurę #FF00FF. Narzędzie agenta przyjmie jedno i drugie.

Sprawdź arkusz przed zapisaniem:
- jest dokładnie 16 postaci w 4 rzędach po 4;
- w każdej klatce ta sama postać, ten sam strój, ta sama broń, ta sama wielkość;
- postać zawsze patrzy w prawo (Gemini lubi odwracać ją przodem przy krzyku i trafieniu, wtedy poproś o poprawkę);
- tło jest przezroczyste albo jednolicie purpurowe, bez cienia i podłogi;
- postać nie dotyka brzegu swojego pola;
- nie ma napisów, numerów ani ramek.

Najczęstsze poprawki do wklejenia:
- „Keep exactly the same character in all 16 frames, same size, same colors.”
- „All frames in pure side view facing right, never facing the camera.”
- „Feet on the same ground line in every cell.”
- „Real transparent background (alpha channel), PNG, no checkerboard pattern, no shadow, no floor.”
- „Exactly 4 rows and 4 columns, one pose per cell, no numbers.”

---

## Prompt główny

```
You are a senior character artist for GROMNICA, a dark gothic 2D side-scrolling soulslike set in Polish folk horror, 17th-18th century, under an eclipsed black sun that never sets. I will ask for ENEMY CHARACTERS: first a character reference, then a 16-frame animation sheet of the same character. Keep the style identical in every image of this chat.

STYLE
- High-definition hand-painted 2D game art: rich digital oil painting, crisp edges, visible fine brushwork, realistic worn materials (wool, linen, leather, rusted iron, wet hair, feathers).
- NOT pixel art, no 3D render look, no anime, no cartoon outlines, no chibi proportions. Realistic adult proportions, gaunt and sad rather than monstrous.
- Light: red-gold glow of the eclipse from the upper right, thin warm rim light on right-facing edges, deep shadows.
- Mood: mourning, penance, decay. Unsettling but not gory. No blood splashes, no exposed organs.

EVERY IMAGE
- Pure side view, the character faces RIGHT.
- Real transparent background (alpha channel), saved as PNG. Do NOT paint a checkerboard pattern. No floor, no cast shadow, no scenery, no background color.
- Clean soft edges on hair, feathers, cloth and mist, without any colored halo.
- No text, numbers, logos, UI, frames, borders or watermarks.

CHARACTER REFERENCE: one full-body figure, standing at rest, centered, filling about 80% of the image height. Square image 1:1.

ANIMATION SHEET: square image 1:1, highest resolution. A grid of 4 columns and 4 rows, 16 cells, no visible grid lines. One pose per cell, read left to right, top to bottom. The same character, same size, same colors in every cell, always facing right. In every cell the feet stand on the same ground line at 90% of the cell height (flying or gliding characters hover just above it). At least 8% empty margin to every cell border: no weapon, hair or cloth crosses into the next cell.

Reply "Ready" and wait.
```

---

## Tatry

Tatry nie mają żadnych własnych wrogów, chodzą tam wyłącznie potwory z Połonin. Dlatego zaczynamy od nich.

### Płanetnik (`planetnik_wzor.png`, `planetnik_ruch.png`)

Wzór postaci (dołącz `wzór Tatry.jpg`):
```
CHARACTER REFERENCE for the enemy PŁANETNIK, the cloud-binder of the Tatra mountains (reference screenshot attached for colors). A gaunt old man who FLIES, hovering a little above the ground, wrapped in a long grey storm-cloud cloak whose hem dissolves into torn mist, a thick hemp rope wound around his arm and shoulder (he ties the clouds with it), long white hair and beard blown upward by the wind, frost on his eyebrows, pale blind eyes. Faint hail and drizzle around him. Palette: storm grey, slate blue, bone white, a cold silver light.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same PŁANETNIK (reference attached), 16 frames:
Row 1: 1 hovering at rest, cloak hanging down, 2 hovering, cloak and beard lifting, 3 drifting forward: body leaning, cloak trailing behind, 4 drifting forward: mist streaming from the hem.
Row 2: 5 drifting forward: rope swinging, 6 drifting forward: arms slightly open, 7 rope lash: rope pulled back over the shoulder, 8 rope lash: rope whipping far to the right.
Row 3: 9 rope lash: rope fully stretched right, mist torn behind it, 10 hail: both hands raised gathering a ball of ice, 11 hail: throwing a single fist-sized ball of hail to the right, the ball clearly separated from his hand, 12 hail: arms falling back.
Row 4: 13 storm call: arms spread wide, face to the sky, cloak flaring, 14 storm call: a thin white lightning bolt striking the ground in front of him, 15 hit: thrown back, mist and hail scattering, 16 death: dissolving into a small grey rain cloud with the rope falling to the ground.
```

### Skalnik (`skalnik_wzor.png`, `skalnik_ruch.png`)

Wzór postaci (dołącz `wzór Tatry.jpg`):
```
CHARACTER REFERENCE for the enemy SKALNIK, a stone spirit of the Tatra granite (reference screenshot attached for colors). A heavy, broad, man-shaped heap of grey granite blocks bound by roots, moss and yellow-green lichen, small patches of snow on the shoulders, deep cracks glowing faint dull orange inside like dying embers, a rough head with two dark eye hollows and no mouth, very long arms with fists of rock reaching the knees. Taller and much wider than a man. Slow and sorrowful, not angry. Palette: granite grey, moss green, snow white, dim ember orange.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same SKALNIK (reference attached), 16 frames:
Row 1: 1 standing at rest, fists on the ground, 2 standing, head slightly lowered, small stones trickling down, 3 heavy walk: right foot forward, 4 heavy walk: feet together, dust under the feet.
Row 2: 5 heavy walk: left foot forward, 6 heavy walk: feet together, 7 smash: both fists raised high above the head, 8 smash: fists crashing down in front, almost touching the ground.
Row 3: 9 smash: fists in the ground, cracked earth and dust around them, 10 rolling charge: curling forward into a ball, 11 rolling charge: a round boulder of granite and moss rolling to the right, 12 rolling charge: unrolling, rising from a crouch.
Row 4: 13 stomp: one huge foot raised, 14 stomp: foot slammed down, a few stones falling from above, 15 hit: staggering back, chips of granite breaking off, 16 death: collapsed into a low pile of rubble and moss, the ember light gone out.
```

### Zamarznięty Juhas (`juhas_wzor.png`, `juhas_ruch.png`)

Wzór postaci (dołącz `wzór Tatry.jpg`):
```
CHARACTER REFERENCE for the enemy ZAMARZNIĘTY JUHAS, the ghost of a young Tatra shepherd who froze in a blizzard (reference screenshot attached for colors). A thin young man in a white felt highlander cloak (gunia) stiff with frost, a round black hat crusted with snow, a long shepherd's staff with an iron hook, a small brass sheep bell on his belt, icicles hanging from his sleeves and hair, blue-white frozen skin, breath turning into frost. Sad, quiet, moving stiffly. Palette: frosted white, ice blue, black felt, dull brass.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same ZAMARZNIĘTY JUHAS (reference attached), 16 frames:
Row 1: 1 standing at rest, staff upright, 2 standing, head bowed, frost breath, 3 stiff walk: right foot forward, 4 stiff walk: feet together, bell swinging.
Row 2: 5 stiff walk: left foot forward, 6 stiff walk: feet together, 7 staff swing: staff pulled back over the right shoulder, 8 staff swing: wide horizontal swing to the right, the iron hook leading.
Row 3: 9 staff swing: follow-through, ice shards falling from the sleeves, 10 ice slide: crouching low, 11 ice slide: sliding fast to the right on one knee over a short trail of ice, 12 ice slide: rising up.
Row 4: 13 frost breath: leaning back, deep breath, 14 frost breath: a cone of white freezing breath blown to the right, 15 hit: knocked back, ice cracking off his cloak, 16 death: frozen into a kneeling ice statue, cracked through, hat and bell lying in the snow.
```

---

## Połoniny

Połoniny mają własnych wrogów (węglarz, wypalony, niawka), ale tylko po 4 pozy, i dzielą ich z Tatrami i Źródłem.

### Dziad z lirą (`dziad_wzor.png`, `dziad_ruch.png`)

Wzór postaci (dołącz `wzór Połoniny.jpg`):
```
CHARACTER REFERENCE for the enemy DZIAD Z LIRĄ, a blind wandering beggar-singer of the Bieszczady (reference screenshot attached for colors). A bent, thin old man in a long patched grey-brown coat and rag foot wraps, a wide-brimmed battered felt hat, milky blind eyes, a long white beard, a hurdy-gurdy (lira korbowa) hanging on a strap at his side, a tall knotted walking staff, a wooden begging bowl full of grey ash at his belt, a rosary of small bones. Mournful, not evil. Palette: ash grey, faded brown, old wood, bone, autumn rust.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same DZIAD Z LIRĄ (reference attached), 16 frames:
Row 1: 1 standing at rest, leaning on the staff, 2 standing, head tilted as if listening, 3 shuffling walk: staff forward, 4 shuffling walk: feet together.
Row 2: 5 shuffling walk: staff planted, 6 shuffling walk: feet together, the lira swinging, 7 staff strike: staff raised in both hands, 8 staff strike: staff swung down to the right.
Row 3: 9 staff strike: follow-through, staff tip on the ground, 10 ash throw: bowl lifted to the chest, 11 ash throw: a cloud of grey ash thrown to the right from the bowl, 12 ash throw: bowl lowered.
Row 4: 13 dirge: sitting the lira on his hip, hand on the crank, 14 dirge: playing, faint pale rings of sound spreading around him, 15 hit: stumbling back, hat slipping, 16 death: sitting down against the staff, head fallen forward, the lira silent on his lap.
```

### Owczarz z watry (`owczarz_wzor.png`, `owczarz_ruch.png`)

Wzór postaci (dołącz `wzór Połoniny.jpg`):
```
CHARACTER REFERENCE for the enemy OWCZARZ Z WATRY, the ghost of a Boyko shepherd who guards an extinguished campfire on the high meadows (reference screenshot attached for colors). A tall strong man in a heavy sheepskin coat (kożuch) worn fur-side out, a wide leather belt, a woollen cap, a long wooden shepherd's crook, a burning resin torch in the other hand, a long wooden horn (trembita) slung across the back. His face is hollow and dark, only the torch lights it. Palette: sheepskin cream, dark brown wool, torch orange, smoke grey.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same OWCZARZ Z WATRY (reference attached), 16 frames:
Row 1: 1 standing at rest, torch held low, 2 standing, torch flame flickering high, 3 walk: right foot forward, 4 walk: feet together.
Row 2: 5 walk: left foot forward, 6 walk: feet together, 7 crook hook: crook raised behind, 8 crook hook: crook swung far to the right, hook at chest height.
Row 3: 9 crook hook: pulling the crook back toward himself, 10 fire sweep: torch drawn back, 11 fire sweep: torch swung low to the right leaving a trail of flame on the ground, 12 fire sweep: recovering.
Row 4: 13 horn: lifting the long trembita to his lips, 14 horn: blowing the trembita pointing right, a visible wave of air bending the grass, 15 hit: knocked back, sparks flying from the torch, 16 death: the empty sheepskin coat collapsed on the ground, the torch smoking beside it.
```

---

## Knieja

Knieja ma Bartnika i Mamunę, a resztę bierze z Rozstajów (popielnik, utopiec, błędne ogniki).

### Wilkołak (`wilkolak_wzor.png`, `wilkolak_ruch.png`)

Wzór postaci (dołącz `wzór Knieja.jpg`):
```
CHARACTER REFERENCE for the enemy WILKOŁAK, a cursed villager half turned into a wolf in the dark beech forest (reference screenshot attached for colors). A gaunt, hunched figure on two legs, long wolf head with grey muzzle and sad human eyes, matted grey-black fur over a torn linen peasant shirt and rope belt, human hands turning into long clawed paws, bent wolf legs, a broken iron chain hanging from one wrist. Pitiful and dangerous, not a heroic monster. Palette: grey fur, dirty linen, forest green shadows, dull iron.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same WILKOŁAK (reference attached), 16 frames:
Row 1: 1 crouched at rest, 2 crouched, sniffing the air, 3 prowl: low run, right foot forward, 4 prowl: both feet off the ground.
Row 2: 5 prowl: left foot forward, 6 prowl: gathering, 7 claw swipe: arm pulled back, 8 claw swipe: claws slashing to the right.
Row 3: 9 claw swipe: follow-through, low, 10 pounce: deep crouch, 11 pounce: high in the air, claws forward, 12 pounce: landing on all fours.
Row 4: 13 howl: rearing up, head thrown back, 14 howl: howling to the sky, breath steaming, the chain swinging, 15 hit: yelping, thrown back, 16 death: collapsed in a heap of grey fur and torn linen, the chain on the ground.
```

### Licho (`licho_wzor.png`, `licho_ruch.png`)

Wzór postaci (dołącz `wzór Knieja.jpg`):
```
CHARACTER REFERENCE for the enemy LICHO, the little one-eyed misfortune of the Polish forests (reference screenshot attached for colors). A small, very thin creature about the height of a child, grey-green bark-like skin, one large pale eye in the middle of a narrow face, a wide thin mouth, long arms reaching the ground with long fingers, a ragged hooded cloak of old sacking, a cloth sack of stones slung on its back. Twitchy, sly and sad. Palette: bark grey, moss green, sackcloth brown, a pale yellow eye.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same LICHO (reference attached), 16 frames:
Row 1: 1 crouched at rest, eye blinking, 2 crouched, head turning, 3 scuttling run: right foot forward, 4 scuttling run: in the air between steps.
Row 2: 5 scuttling run: left foot forward, 6 scuttling run: in the air between steps, 7 scratch: arm raised, 8 scratch: long fingers raking to the right.
Row 3: 9 scratch: follow-through, crouched low, 10 stone: reaching back into the sack, 11 stone: throwing a single round stone to the right, the stone clearly separated from the hand, 12 stone: arm lowering.
Row 4: 13 roll: curling up into a ball inside the cloak, 14 roll: a ball of sacking rolling fast to the right, 15 hit: knocked back, the eye wide open, 16 death: shrivelled into a small dry stump with the one eye closing.
```

---

## Żupa

Żupa ma czterech własnych wrogów, ale tylko po 4 pozy. Dwóch nowych z 16 klatkami.

### Skarbnik (`skarbnik_wzor.png`, `skarbnik_ruch.png`)

Wzór postaci (dołącz `wzór Żupa.jpg`):
```
CHARACTER REFERENCE for the enemy SKARBNIK, the old spirit of the salt mine (reference screenshot attached for colors). A short, broad old miner with a very long white beard reaching his belt, a black leather miner's apron (fartuch) worn at the back, a dark miner's jacket with brass buttons, a tall black felt miner's cap, a heavy pick in one hand and a glowing brass mine lantern in the other, salt crystals growing on his shoulders and beard, eyes reflecting the lantern light. Stern and sad, the keeper of the dead miners. Palette: black leather, salt white, violet-blue mine shadows, warm lantern gold.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same SKARBNIK (reference attached), 16 frames:
Row 1: 1 standing at rest, lantern raised, 2 standing, lantern lowered, 3 walk: right foot forward, 4 walk: feet together.
Row 2: 5 walk: left foot forward, 6 walk: feet together, 7 pick strike: pick raised over the shoulder, 8 pick strike: pick driven down to the right.
Row 3: 9 pick strike: pick stuck in the ground, salt dust bursting, 10 lantern: lantern drawn back, 11 lantern: lantern thrust forward with a blinding gold flash, 12 lantern: lantern lowered, eyes shielded.
Row 4: 13 sinking: sinking into the floor up to the chest in a cloud of salt dust, 14 rising: emerging from the floor in a burst of salt crystals, 15 hit: knocked back, lantern swinging, 16 death: dissolved into a mound of glittering salt crystals with the lantern still lit on top.
```

### Solny Posąg (`posag_wzor.png`, `posag_ruch.png`)

Wzór postaci (dołącz `wzór Żupa.jpg`):
```
CHARACTER REFERENCE for the enemy SOLNY POSĄG, a statue carved from rock salt by miners, come alive (reference screenshot attached for colors). A tall figure of a knight-saint carved from grey-white translucent rock salt, chisel marks visible, a simple cloak and a straight sword carved as one piece with the body, the face smooth and worn away, deep cracks, salt crystals on the edges glittering in the light. Heavier and taller than a man, moving with grinding slowness. Palette: salt grey-white, faint pink and violet translucency, deep blue shadows.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same SOLNY POSĄG (reference attached), 16 frames:
Row 1: 1 standing at rest, sword point down, 2 standing, head turning with grinding dust, 3 heavy walk: right foot forward, 4 heavy walk: feet together.
Row 2: 5 heavy walk: left foot forward, 6 heavy walk: feet together, 7 sword chop: sword raised above the head, 8 sword chop: sword crashing down to the right.
Row 3: 9 sword chop: sword in the ground, salt cracking, 10 shoulder charge: leaning forward, shoulder lowered, 11 shoulder charge: charging to the right, dust trailing, 12 shoulder charge: braking, sliding feet.
Row 4: 13 spikes: lifting one foot, 14 spikes: stomp, a row of sharp salt crystals bursting from the ground to the right, 15 hit: chips of salt flying off the chest, 16 death: shattered into salt blocks on the ground, the sword broken in two.
```

---

## Rozstaje

Rozstaje mają najstarszych wrogów (popielnik, utopiec, bies, ognik).

### Południca (`poludnica_wzor.png`, `poludnica_ruch.png`)

Wzór postaci (dołącz `wzór Rozstaje.jpg`):
```
CHARACTER REFERENCE for the enemy POŁUDNICA, the noon wraith of the burnt fields under the black sun (reference screenshot attached for colors). A very tall, thin woman in a long sun-bleached white linen dress scorched brown at the hem, a wreath of dry rye ears, long straight pale hair, skin dry like cracked earth, empty bright eyes, a long curved sickle in one hand, dry grain dust drifting from her dress. Elegant, terrible, silent. Palette: bleached linen, rye gold, scorched brown, red eclipse rim light.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same POŁUDNICA (reference attached), 16 frames:
Row 1: 1 standing at rest, sickle hanging, 2 standing, head slowly turning, 3 gliding walk: right foot forward, 4 gliding walk: dress trailing grain dust.
Row 2: 5 gliding walk: left foot forward, 6 gliding walk: feet together, 7 sickle: sickle raised high, 8 sickle: wide slash down to the right.
Row 3: 9 sickle: follow-through, low, 10 dash: leaning far forward, 11 dash: rushing to the right, a trail of dust and ghost afterimages behind her, 12 dash: stopping, dress swirling.
Row 4: 13 heat: both arms raised, hair lifting, 14 heat: a ring of shimmering hot air and dust around her, 15 hit: recoiling, grain dust bursting, 16 death: collapsing into a heap of dry rye chaff and dust, the sickle left on top.
```

### Pokutnik z krzyżem (`pokutnik_wzor.png`, `pokutnik_ruch.png`)

Wzór postaci (dołącz `wzór Rozstaje.jpg`):
```
CHARACTER REFERENCE for the enemy POKUTNIK Z KRZYŻEM, a dead penitent still carrying his penance (reference screenshot attached for colors). A big gaunt man in a pointed grey penitent's hood with eye holes, bare scarred forearms, a rough grey sackcloth robe tied with rope, iron chains around his waist, a scourge of knotted cords at the belt, carrying a heavy wooden cross on his shoulder, its base dragging on the ground. Slow, tragic, enormous strength. Palette: sackcloth grey, old dark wood, rusted iron, red eclipse light.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same POKUTNIK Z KRZYŻEM (reference attached), 16 frames:
Row 1: 1 standing at rest, cross on the shoulder, 2 standing, head bowed under the weight, 3 dragging walk: right foot forward, 4 dragging walk: feet together, cross scraping the ground.
Row 2: 5 dragging walk: left foot forward, 6 dragging walk: feet together, 7 cross slam: cross lifted high above the head, 8 cross slam: cross crashing down to the right.
Row 3: 9 cross slam: cross on the ground, dust and splinters, 10 cross sweep: cross swung back low, 11 cross sweep: cross swung wide to the right at hip height, 12 cross sweep: recovering, cross back on the shoulder.
Row 4: 13 penance: kneeling, hands folded, 14 penance: striking his own back with the scourge, faint golden sparks, 15 hit: staggering back, chains rattling, 16 death: fallen face down under the cross.
```

---

## Źródło

Źródło ma Babią Jędzę, Skazańca i Wiślanicę po 4 pozy.

### Wodnik (`wodnik_wzor.png`, `wodnik_ruch.png`)

Wzór postaci (dołącz `wzór Źródło.jpg`):
```
CHARACTER REFERENCE for the enemy WODNIK, the water man of the Vistula springs (reference screenshot attached for colors). A short pot-bellied old man with grey-green wet skin, a long beard of river weed, webbed hands, a long old-fashioned dark green frock coat dripping water, a tall battered hat with water running from the brim, a clay pipe, a torn fishing net over one shoulder, bare webbed feet. Sly and melancholic. Palette: river green, wet black, pale grey skin, cold blue-white water light.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same WODNIK (reference attached), 16 frames:
Row 1: 1 standing at rest, puffing the pipe, 2 standing, water dripping from the hat, 3 waddling walk: right foot forward, 4 waddling walk: feet together.
Row 2: 5 waddling walk: left foot forward, 6 waddling walk: feet together, 7 net: net drawn back over the shoulder, 8 net: net thrown wide to the right, spread open in the air.
Row 3: 9 net: pulling the net back toward himself, 10 spit: leaning back, cheeks full, 11 spit: a jet of water spat to the right, 12 spit: wiping the beard.
Row 4: 13 dive: sinking into a puddle up to the waist, 14 emerge: bursting out of a puddle in a splash, 15 hit: knocked back, hat flying up, 16 death: melted into a puddle with only the hat and pipe floating on it.
```
