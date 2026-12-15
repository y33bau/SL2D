# Gromnica: nowi wrogowie Jury i Pienin (Gemini, Nano Banana)

Jura i Pieniny nie mają własnych zwykłych wrogów. Chodzą tam niawki, wypalone, błądniki i węglarze z wcześniejszych krain. Zamawiamy czterech nowych, po dwóch na krainę, i od razu z **pełniejszym ruchem: 16 klatek na wroga zamiast 4**. Babia Jędza czy Skazaniec mają tylko stanie, krok, zamach i cios. Nowi mają chód w czterech fazach, dwa różne ataki, ruch specjalny, trafienie i śmierć.

Prompty są po angielsku, bo generator lepiej ich słucha.

| Kraina | Wróg | Charakter w walce |
| --- | --- | --- |
| Jura | **Halabardnik z ruin** | wolny, długi zasięg, ciężkie cięcie z góry, pchnięcie przez pół ekranu |
| Jura | **Krukarz** | szybki i skoczny, dziobie, doskakuje, wypuszcza kruka (pocisk) |
| Pieniny | **Rusałka** | sunie nad ziemią, chłoszcze mokrymi włosami, krzyk spowalnia |
| Pieniny | **Zbójnik spod Sokolicy** | agresywny, seria dwóch cięć ciupagą, skok z góry na Kata |

## Jak pracować

Każdy wróg powstaje w **dwóch krokach**, w tym samym czacie:

1. **Wzór postaci**: jeden duży rysunek. Oceniasz wygląd. Jeśli coś nie pasuje, poprawiasz zdaniem po angielsku („Same character, but …”), aż będzie dobrze.
2. **Arkusz ruchu**: 16 klatek tego samego wroga w siatce 4×4. Do wiadomości dołączasz zatwierdzony wzór postaci.

Kolejność:
1. Wejdź na gemini.google.com i otwórz **nowy czat**. Wybierz tworzenie obrazów (Nano Banana).
2. Wklej **Prompt główny**. Poczekaj na odpowiedź „Ready”.
3. Dołącz zrzut krainy (`wzór Jura.jpg` albo `wzór Pieniny.jpg` z tego folderu) i wklej **wzór postaci** pierwszego wroga.
4. Gdy wygląd jest dobry, pobierz go i zapisz jako np. `krukarz_wzor.png`.
5. Dołącz ten wzór i wklej **arkusz ruchu**. Zapisz jako np. `krukarz_ruch.png`.
6. Pliki zapisuj w folderze **`Moby Gemini`** w folderze gry. Napisz agentowi, że są. Agent wytnie klatki, ustawi stopy na jednej linii, podepnie wroga do gry i pokaże nagranie walki.

Zacznij od **Krukarza**. Po nim zobaczymy, czy Gemini trzyma postać przez 16 klatek. Dopiero potem reszta.

Sprawdź arkusz przed zapisaniem:
- jest dokładnie 16 postaci w 4 rzędach po 4;
- w każdej klatce to ta sama postać, ten sam strój, ta sama broń, ta sama wielkość;
- postać zawsze patrzy w prawo;
- tło jest naprawdę przezroczyste: po otwarciu w podglądzie Windows widać za postacią czarne albo białe tło okna, a nie namalowaną szachownicę; bez cienia i podłogi;
- plik jest w PNG (JPEG nie zapisuje przezroczystości);
- postać nie dotyka brzegu swojego pola i nie wchodzi w pole obok;
- nie ma napisów, numerów ani ramek.

Najczęstsze poprawki do wklejenia:
- „Keep exactly the same character in all 16 frames, same size, same colors.”
- „All frames facing right, feet on the same ground line in every cell.”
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

## Jura

### Krukarz (`krukarz_wzor.png`, `krukarz_ruch.png`) — gotowy, zrobiony jeszcze na purpurze

Wzór postaci (dołącz `wzór Jura.jpg`):
```
CHARACTER REFERENCE for the enemy KRUKARZ, "the Crow Keeper" of the castle ruins in the Polish Jura limestone valleys (reference screenshot attached for colors). A hunched, very thin man of human height in a long ragged cloak made of black crow feathers, a long beak-like mask of grey birch bark tied with a red thread, a few crow skulls on a cord around his neck, bare wiry forearms with long dirty fingers ending in hooked iron claws, crouched stance like a bird about to hop. Palette: black, ash grey, bone, dull red thread, cold limestone white highlights.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same KRUKARZ (reference attached), 16 frames:
Row 1: 1 crouched rest, 2 rest with head tilted like a listening bird, 3 hopping walk: crouch, 4 hopping walk: small hop in the air.
Row 2: 5 hopping walk: landing, 6 hopping walk: upright with cloak spread, 7 peck attack: leaning back with the beak raised, 8 peck attack: lunging forward, beak and claws stabbing right.
Row 3: 9 peck attack: follow-through, low and stretched, 10 leap attack: deep crouch, cloak gathered, 11 leap attack: high in the air, claws forward, feathers trailing, 12 leap attack: landing low with claws raking the ground.
Row 4: 13 crow call: standing tall, cloak flung open, mask raised to the sky, 14 crow call: arm thrust forward releasing a single black crow flying right, 15 hit: thrown back, feathers flying off the cloak, 16 death: collapsed on the ground as a heap of black feathers with the bark mask on top.
```

### Halabardnik z ruin (`halabardnik_wzor.png`, `halabardnik_ruch.png`)

Wzór postaci (dołącz `wzór Jura.jpg`):
```
CHARACTER REFERENCE for the enemy HALABARDNIK Z RUIN, "the Halberdier of the Ruins", a dead castle guard who never left his post in a burned limestone castle in the Polish Jura. A tall broad man in rusted 17th-century half-armor over a faded red wool coat, a dented morion helmet, his skin and beard turned grey and cracked like limestone, white stone dust falling from the joints, holding a long rusted halberd with a torn red pennant. Heavy, slow, upright posture. Palette: rust, faded crimson, limestone grey-white, dark iron.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same HALABARDNIK (reference attached), 16 frames:
Row 1: 1 guard stance, halberd upright, 2 guard stance, head slightly lowered, 3 heavy walk: right foot forward, 4 heavy walk: feet together, halberd swaying.
Row 2: 5 heavy walk: left foot forward, 6 heavy walk: feet together, 7 overhead chop: halberd raised high behind the head, 8 overhead chop: halberd blade crashing down in front, almost touching the ground.
Row 3: 9 overhead chop: stuck low, dust bursting from the joints, 10 long thrust: halberd pulled back at hip level, 11 long thrust: full lunge, halberd stabbing far to the right, 12 long thrust: pulling the halberd back.
Row 4: 13 sweep: halberd swung low behind, body twisted, 14 sweep: halberd sweeping low across the ground in front, 15 hit: staggering back, chips of stone breaking off, 16 death: kneeling, crumbling into limestone rubble, the halberd falling.
```

---

## Pieniny

### Rusałka (`rusalka_wzor.png`, `rusalka_ruch.png`)

Wzór postaci (dołącz `wzór Pieniny.jpg`):
```
CHARACTER REFERENCE for the enemy RUSAŁKA, a drowned girl spirit of the Dunajec river gorge in the Pieniny mountains (reference screenshot attached for colors). A thin pale young woman in a soaked white linen shift, very long dark wet hair reaching the ground and moving like river weed, a wreath of withered river flowers, blue-grey skin, empty pale eyes, water dripping from her hair and fingertips, bare feet hovering just above the ground. Sad and beautiful, not monstrous. Palette: pale linen, blue-grey, dark green-black hair, cold river light.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same RUSAŁKA (reference attached), 16 frames:
Row 1: 1 hovering at rest, hair hanging down, 2 hovering, hair slowly lifting, 3 gliding forward: body leaning, hair trailing behind, 4 gliding forward: hair flowing in a wave.
Row 2: 5 gliding: shift fluttering, 6 gliding: arms slightly raised, 7 hair lash: head and hair thrown back, 8 hair lash: long wet hair whipping forward to the right like a rope.
Row 3: 9 hair lash: hair fully extended right, water drops flying, 10 grasp: both arms reaching forward, fingers spread, 11 grasp: lunging forward, hands closing, 12 grasp: pulling back toward herself.
Row 4: 13 scream: mouth open wide, hair rising around her head, 14 scream: a ring of spray around her, arms spread wide, 15 hit: recoiling, hair splashing like water, 16 death: dissolving into a falling sheet of water with only the flower wreath left on the ground.
```

### Zbójnik spod Sokolicy (`zbojnik_wzor.png`, `zbojnik_ruch.png`)

Wzór postaci (dołącz `wzór Pieniny.jpg`):
```
CHARACTER REFERENCE for the enemy ZBÓJNIK SPOD SOKOLICY, the ghost of a highland robber hanged near the Sokolica rock in the Pieniny mountains. A lean strong man in a 17th-century Polish highlander outfit: wide leather belt with brass buckles, white felt trousers with dark embroidery gone grey, a short dark coat, a round black hat with a broken feather, long hair and moustache, a hangman's rope still around his neck, holding a ciupaga (highland shepherd's axe on a long stick). Faint mist rising from him. Aggressive, ready stance. Palette: off-white felt, dark brown leather, dull brass, grey ghost mist.
```

Arkusz ruchu (dołącz zatwierdzony wzór):
```
ANIMATION SHEET of the same ZBÓJNIK (reference attached), 16 frames:
Row 1: 1 ready stance, ciupaga in both hands, 2 ready stance, weight shifted, 3 fast stride: right foot forward, 4 fast stride: in the air between steps.
Row 2: 5 fast stride: left foot forward, 6 fast stride: in the air between steps, 7 first cut: ciupaga raised over the right shoulder, 8 first cut: diagonal slash down to the right.
Row 3: 9 second cut: spinning back, ciupaga swung low behind, 10 second cut: rising slash up to the right, 11 leap: crouched, ciupaga raised high with both hands, 12 leap: high in the air, about to strike down.
Row 4: 13 leap: landing with the ciupaga smashing into the ground, 14 recovery: pulling the ciupaga up, rope swinging, 15 hit: knocked back, hat falling, 16 death: sinking to his knees and fading into grey mist, only the hat and the ciupaga left on the ground.
```
