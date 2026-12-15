# Gromnica: efekty zwykłych wrogów i zapowiedzi ataków (Gemini)

Bossowie mają już malowane efekty, ale wiele rzeczy w walce gra nadal rysuje kreskami, gradientami i kółkami. Dotyczy to fali soli Solnicy, roju Bartnika, pocisków ogników i ostrzeżeń przed atakami bossów. Ten pakiet je zastępuje. Dochodzą też efekty nowych wrogów, którzy na razie mają tylko drobinki: lampa Skarbnika, mróz Juhasa i ogień oraz trembita Owczarza.

Tak jak przy bossach, zamawiamy **arkusze pojedynczych efektów**. Każdy efekt to jeden nieruchomy obraz, a ruch dodaje gra. Trzy arkusze po 9 efektów:

| Arkusz | Tło | Co zastępuje |
| --- | --- | --- |
| 1. Zapowiedzi (`wrogowie_zapowiedzi.png`) | czarne | kreski i prostokąty ostrzegające przed atakiem: Warzelnik, Mamuna, Strzyga, Wdowa, Pani Połonin, Gazda, Płanetnik, Matka, Kantor, Flisak, okrąg do parowania |
| 2. Światło i żar (`wrogowie_swiatla.png`) | czarne | pociski ogników, odbity pocisk, kręgi Południcy i Dziada, lampa Skarbnika, pokuta Pokutnika, mróz Juhasa, trembita i ogień Owczarza |
| 3. Materia (`wrogowie_materia.png`) | purpurowe | fala soli Solnicy, kolce Posągu, rój Bartnika, tupnięcie i toczenie Skalnika, woda Wodnika, kręgi zejścia pod ziemię, ślizg Juhasa |

Gemini nie robi przezroczystego tła, dlatego tło jest jednolite:
- **czarne** (#000000) dla efektów, które świecą. Gra dodaje je jak światło, więc czerń znika sama;
- **purpurowe** (#FF00FF) dla efektów z materii (sól, woda, kamienie, pszczoły). Agent wycina ten kolor.

Prompty są po angielsku, bo generator lepiej ich słucha.

## Jak pracować

1. Wejdź na gemini.google.com i otwórz **nowy czat**. Wybierz tworzenie obrazów (Nano Banana).
2. Wklej **Prompt główny** (ten sam co przy efektach bossów). Poczekaj na odpowiedź.
3. Wklej prompt **Arkusza 1**. Pobierz obraz w pełnym rozmiarze.
4. W tym samym czacie zrób Arkusze 2 i 3.
5. Zapisz wszystkie trzy w folderze **`Efekty Wrogów - Gemini`** w folderze gry, pod nazwami z tabeli. Napisz agentowi, że są. Agent wytnie efekty, podepnie je w grze i pokaże zrzuty.

Sprawdź przed zapisaniem:
- tło jest jednolite, bez szumu, gradientu i cienia;
- jest dokładnie 9 efektów w siatce 3×3, każdy we własnym polu i nigdzie nie dotyka brzegu pola;
- nie ma napisów, ramek, postaci ani broni (sam efekt);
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
- A grid of 3x3. One effect per cell, centered in its cell, with at least 8% empty margin to the cell border. No visible grid lines.
- The background is ONE perfectly flat solid color that I name in each request: either pure black #000000 or pure magenta #FF00FF. No gradient, no noise, no vignette, no floor, no shadow on the background.
- Pure side view. Marks on the ground are seen from the side: very flat and wide, like a thin ellipse lying on the floor.
- Only the effects. No characters, no hands, no weapons, no creatures, no text, no logos, no frames, no watermarks.
- On a magenta sheet, the effects themselves never contain magenta or pink.

Answer "Ready" and wait.
```

---

## Arkusz 1. Zapowiedzi (`wrogowie_zapowiedzi.png`)

To ostrzeżenia: gracz widzi je na chwilę przed atakiem. Mają być czytelne, ale delikatne, bo gra rozjaśnia je stopniowo.

```
EFFECT SHEET of WARNING MARKS that appear a moment before an attack hits. They must read clearly but stay subtle and thin.
Background: pure black #000000. Grid 3x3.
1) A flat glowing mark on the ground, seen from the side: a thin wide ellipse of orange embers and small glowing cracks in the earth, brightest in the middle.
2) The same flat ground mark in cold white-blue: crackling static and a little frost, as before a lightning strike.
3) The same flat ground mark in dark crimson with a few pale bone-white sparks.
4) The same flat ground mark in pale teal brine with tiny white salt glints.
5) A very thin vertical ray falling from the top of the cell to the bottom, faint dark crimson with a brighter core, like a thread of light.
6) The same very thin vertical ray in pale teal and salt white.
7) A flat ground mark of sickly yellow-grey storm dust slowly circling, wider than the others.
8) A long thin horizontal line of golden candle light lying along the ground, sharp at the right end and fading to the left.
9) A thin round halo of warm golden candle light, a perfect circle, empty in the middle, with a soft glow.
```

## Arkusz 2. Światło i żar (`wrogowie_swiatla.png`)

```
EFFECT SHEET of glowing enemy effects.
Background: pure black #000000. Grid 3x3.
1) A small ball of pale cyan-green ghost fire flying right, with a short wavering tail of the same cold flame.
2) A ball of warm golden fire flying right, with a long trail of orange embers behind it.
3) A flat ring of shimmering midday heat seen from the side: a wide thin ellipse of golden haze, dry grass seeds and small embers, empty in the middle.
4) A flat ring of grey-white ash and faint candle light seen from the side, wide and thin, empty in the middle, like a funeral song made visible.
5) A cone of warm yellow lantern light shining to the right, narrow at the left and wide at the right, with floating dust in it.
6) A tall soft oval aura of golden light with a few drifting sparks, empty in the middle, as if around a kneeling penitent.
7) A cone of icy breath blowing to the right: pale blue frost mist with small ice crystals, narrow at the left, wide at the right.
8) A curved shockwave of pale wind moving right, like the sound of a long shepherd's horn, a wide crescent arc with dust in it.
9) A low line of fire running along the ground to the right, flames knee-high, burning dry grass.
```

## Arkusz 3. Materia (`wrogowie_materia.png`)

```
EFFECT SHEET of material enemy effects.
Background: pure magenta #FF00FF. Grid 3x3.
1) A low wave of grey-white salt crystals and pale teal brine rolling along the ground to the right, about knee-high, the front edge sharp.
2) A row of three sharp white salt crystals bursting up from the ground, the middle one tallest, with salt crumbs flying.
3) A loose cloud of small dark bees with a few golden ones, irregular, slightly drifting right.
4) A low wide burst of cracked earth, dust and small stones thrown up from the ground, as after a heavy stomp.
5) A horizontal jet of murky green-blue river water flying right, with drops breaking off.
6) A flat ring of disturbed dark water seen from the side, wide and thin, with small splashes on its edge.
7) A flat ring of grey-white salt dust and crumbs seen from the side, wide and thin, with a few small crystals.
8) A long low trail of grey dust and pebbles, thick at the right end, fading to the left, as behind a rolling boulder.
9) A long low trail of ice shards and powdered snow along the ground, thick at the right end, fading to the left.
```
