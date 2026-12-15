# Gromnica: efekty ataków bossów i otoczenia (Gemini)

Próba z Gemini, które jeszcze nie robiło grafik do Gromnicy. Zamawiamy **arkusze pojedynczych efektów**: smugi ciosów, fale, pioruny, rozpryski, parę, kurz. Każdy efekt to jeden nieruchomy obraz. Ruch dodaje gra: obraz rośnie, obraca się, przesuwa i gaśnie. Dzięki temu nie trzeba z Gemini wyciągać równych klatek animacji, a w tym jest najsłabsze.

Gemini nie robi przezroczystego tła, dlatego tło jest jednolite:
- **czarne** (#000000) dla efektów, które świecą (ogień, światło, piorun, magia). Gra dodaje je jak światło, więc czerń znika sama;
- **purpurowe** (#FF00FF) dla efektów z materii (sól, kamienie, woda, błoto, liście). Agent wycina ten kolor.

Prompty są po angielsku, bo generator lepiej ich słucha.

## Jak pracować

1. Wejdź na gemini.google.com i otwórz **nowy czat**. Wybierz tworzenie obrazów („Utwórz obraz” albo model z obrazami, np. Nano Banana).
2. Wklej **Prompt główny**. Poczekaj na odpowiedź.
3. Wklej **Arkusz 1, Strzyga**. To próba: na nim sprawdzimy, czy Gemini się nadaje.
4. Pobierz obraz (pełny rozmiar) i zapisz w folderze `art_src/efekty/` pod nazwą podaną przy arkuszu.
5. Napisz agentowi, że plik jest. Agent wytnie efekty, podepnie je do walki i pokaże nagranie. Dalsze arkusze dopiero po Twojej ocenie, w tym samym czacie.

Sprawdź przed zapisaniem:
- tło jest jednolite, bez szumu, gradientu i cienia;
- jest tyle efektów, ile w prompcie, każdy we własnym polu siatki i nigdzie nie dotyka brzegu pola;
- nie ma napisów, ramek, postaci ani broni (sam efekt, bez trzymającego go bossa);
- w efektach na purpurowym tle nie ma purpury ani różu.

Jeśli Gemini doda postać albo pomiesza pola, napisz mu: „Only the effects, no characters, one effect per grid cell, keep the background pure”.

---

## Prompt główny

```
You are a VFX artist for GROMNICA, a dark gothic 2D side-scrolling soulslike set in Polish folk horror, 17th-18th century, under an eclipsed black sun. I will ask for one EFFECT SHEET at a time. Keep the style identical in every image of this chat.

STYLE
- Hand-painted 2D game VFX matching a rich digital oil painting world: painterly, visible brushwork, soft natural light, wisps and particles with real texture.
- NOT pixel art, no 3D render look, no anime speed lines, no cartoon outlines, no lens flares, no sci-fi energy.
- Effects feel old, sacred and elemental: candle fire, ash, salt, wind, water, frost, storm.

LAYOUT OF EVERY SHEET
- Square image, 1:1, highest resolution.
- A grid that I name in each request (2x2 or 3x3). One effect per cell, centered in its cell, with at least 8% empty margin to the cell border. No visible grid lines.
- The background is ONE perfectly flat solid color that I name in each request: either pure black #000000 or pure magenta #FF00FF. No gradient, no noise, no vignette, no floor, no shadow on the background.
- Pure side view.
- Only the effects. No characters, no hands, no weapons, no creatures, no text, no logos, no frames, no watermarks.
- On a magenta sheet, the effects themselves never contain magenta or pink.

Answer "Ready" and wait.
```

---

## Arkusz 1. Strzyga, „Ta o dwóch duszach” (`strzyga.png`)

```
EFFECT SHEET for the boss STRZYGA, a two-souled night demon woman in a torn bridal dress. Palette: crimson, dark blood red, bone white, pale gold sparks.
Background: pure black #000000. Grid 2x2.
1) A wide crescent claw slash made of three parallel curved crimson streaks, fading at the ends, moving left to right.
2) A thin vertical ray of pale bone-white light with a crimson edge, falling from above, with a few sparks at the bottom.
3) A low horizontal dash trail: a long smear of crimson mist and dark red feathers, thick at the right end, fading to the left.
4) A circular burst of crimson and pale gold sparks, like a scream shockwave, ring-shaped, empty in the middle.
```

## Arkusz 2. Słona Wdowa (`wdowa.png`)

```
EFFECT SHEET for the boss SALT WIDOW, a grieving widow in a salt mine whose tears turned to salt. Palette: dull grey-white salt, pale teal brine, cold steel grey.
Background: pure magenta #FF00FF. Grid 2x2.
1) A low wave of brine and salt crust rolling to the right, curling at the front, with salt crystals breaking off.
2) A short burst of falling salt grains and small sharp salt shards, as if poured from above, in a vertical column.
3) A wide sweeping arc of salt spray and brine droplets, moving left to right.
4) A small cluster of jagged salt crystals bursting out of the ground, with salt dust around it.
```

## Arkusz 3. Leszy, „Ten, który niesie dzwon” (`leszy.png`)

```
EFFECT SHEET for the boss LESZY, a forest spirit carrying a church bell inside a cage of roots. Palette: moss green, dark bark brown, amber, old bronze.
Background: pure black #000000. Grid 2x2.
1) A ring-shaped sound wave of a bell toll: concentric soft amber-bronze rings, empty in the middle.
2) A wide horizontal shockwave close to the ground, made of amber light, dust and torn moss, moving right.
3) A swirl of falling leaves and moss lit by amber light, vertical.
4) A burst of bark splinters and dust with an amber glow, as from a heavy root slamming into the ground.
```

## Arkusz 4. Pani Połonin (`poloniny.png`)

```
EFFECT SHEET for the boss LADY OF THE MEADOWS, a blindfolded mountain woman in an embroidered white dress who commands the wind. Palette: autumn gold grass, rust red, pale grey wind, cold dusk blue.
Background: pure magenta #FF00FF. Grid 2x2.
1) A horizontal gust of wind made of streaks of pale grey air carrying golden grass blades and leaves, moving right.
2) A whip-like lash of braided golden meadow grass, long and curved, moving left to right.
3) A burst of torn grass and dry earth flying up from the ground.
4) A small swirling whirlwind of golden leaves and dust, vertical.
```

## Arkusz 5. Kantor, „Strażnik ostatniej zwrotki” (`kantor.png`)

```
EFFECT SHEET for the boss THE CANTOR, an old church singer in a burnt monastery whose song turns to ash. Palette: ash grey, ember orange, burnt parchment, warm candle gold.
Background: pure black #000000. Grid 2x2.
1) A horizontal wave of ash and embers moving right, as a sung note made visible, with floating burnt sheet-music scraps.
2) A tall vertical wall of rising ash and ember sparks, like a choir's voice rising from the floor.
3) A short wide slash of embers in the shape of a swinging liturgical stole, curved, moving left to right.
4) Three or four burning parchment pages flying, edges glowing orange.
```

## Arkusz 6. Flisak (`flisak.png`)

```
EFFECT SHEET for the boss THE RAFTSMAN, a drowned river raftsman on the Dunajec gorge who fights with a long pole. Palette: cold green-grey river water, white foam, wet dark wood.
Background: pure magenta #FF00FF. Grid 2x2.
1) A wave of river water with white foam rolling to the right, low and long.
2) A big vertical splash of water and foam, as when a pole strikes the river.
3) A strong river current seen from the side: long horizontal streaks of water and foam moving right.
4) A low wide spray of water droplets in an arc, moving left to right, at knee height.
```

## Arkusz 7. Opętany Gazda, „Ten, który wiąże chmury” (`gazda.png`)

```
EFFECT SHEET for the boss THE POSSESSED HIGHLANDER, an old Tatra mountain farmer with a shepherd's axe who binds storm clouds. Palette: cold white-blue lightning, dark storm grey, snow white.
Background: pure black #000000. Grid 2x2.
1) A jagged vertical lightning bolt striking down, white core with pale blue glow, with a small burst at the bottom.
2) A wide curved slash of cold blue-white light, like a mountain axe swing, moving left to right.
3) A ground shockwave of snow and frost sparks spreading left and right from the center.
4) A swirl of snow and pale blue sparks, the gust of the halny wind, moving right.
```

## Arkusz 8. Matka Niepogody (`matka.png`)

```
EFFECT SHEET for the boss MOTHER OF FOUL WEATHER, an ancient weather witch on a mountain peak with a twisted staff. Palette: storm grey, cold blue rain, dirty white, a little sickly yellow.
Background: pure black #000000. Grid 2x2.
1) A curse bolt: a thin crooked vertical streak of sickly pale yellow-white light falling from the sky, with a small ring of mist where it hits.
2) A horizontal wall of slanted rain and wind moving right.
3) A curved strike trail of grey storm mist and rain, as from a swung staff, moving left to right.
4) A swirling storm cloud seen from the side, dark grey with pale blue light inside, round and flat.
```

## Arkusz 9. Odbicie Kata, „Ten, który pamięta” (`odbicie.png`)

```
EFFECT SHEET for the boss THE EXECUTIONER'S REFLECTION, a spectral water copy of the hero. Palette: cyan, pale turquoise, silver white, deep teal.
Background: pure black #000000. Grid 2x2.
1) A wide crescent slash of cyan spectral light, like an axe swing, moving left to right.
2) A low wave of glowing cyan water rolling to the right.
3) A ring of cyan water ripples seen slightly from the side, flat ellipse.
4) A burst of cyan water droplets and silver sparks, like a mirror shattering into water.
```

## Arkusz 10. Otoczenie (`otoczenie.png`)

```
EFFECT SHEET for environmental effects. Palette per effect as described.
Background: pure magenta #FF00FF. Grid 3x3.
1) A puff of white-grey steam rising from a vent, vertical, soft.
2) A cloud of grey dust kicked up from the ground, low and wide.
3) A low wide drifting mist, pale grey, flat and long.
4) A small splash of dark muddy water.
5) A falling clump of snow breaking apart.
6) A few dry autumn leaves, rust and gold, scattered as if blown by wind.
7) A flake of grey ash and a few smaller ash flakes, drifting.
8) A falling handful of grey-white salt crumbs.
9) Water drops falling from above, three or four, with tiny splashes.
```

## Arkusz 11. Światła (`swiatla.png`)

```
EFFECT SHEET for light effects. Background: pure black #000000. Grid 3x3.
1) A soft warm candle glow, round, amber.
2) A cluster of rising ember sparks, orange, vertical.
3) A soft cold moonlight shaft, slanted, pale blue.
4) A small will-o'-the-wisp flame, cyan, with a faint trail.
5) A burst of golden sparks, as when steel parries steel.
6) A thin horizontal flash of white light with a gold edge, as a perfect parry.
7) A soft red-gold glow of the eclipse corona, a ring.
8) Fire flickering from a charcoal kiln opening, orange and red, small.
9) A pale holy light rising from the ground, gold, column-shaped, soft.
```
