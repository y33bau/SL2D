# Gromnica: dolina w warstwach za Katem, dla wszystkich krain (ChatGPT)

W Rozstajach za Katem jadą trzy przezroczyste pasy doliny: daleki, środkowy i bliski. Każdy przesuwa się z inną prędkością, więc widać głębię. Inne krainy mają jeden malowany obraz, który stoi jak dekoracja.

Każda kraina dostaje teraz **dwa pasy** jak w Rozstajach: **środkowy** i **bliski**. Obecne malowane obrazy krain zostają za nimi jako daleki plan i niebo, więc nic z nich nie znika. Łańcut tego nie potrzebuje, bo komnaty zamku to zamknięte sale.

Prompty są po angielsku, bo generator lepiej ich słucha.

## Jak pracować

1. Otwórz **nowy czat** w ChatGPT.
2. Wklej **Prompt główny**. Poczekaj na odpowiedź „Ready”.
3. Zacznij od **Kniei**. Dołącz do wiadomości obraz wzoru z folderu `art_src/warstwy_tla/wzory/` (np. `knieja.jpg`, to zrzut z gry) i wklej prompt **środkowego** pasa. Potem, w tym samym czacie, prompt **bliskiego**.
4. Pobierz oba obrazy jako **PNG** i zapisz w folderze `art_src/warstwy_tla/` pod nazwami podanymi przy krainie.
5. Napisz agentowi, że pliki są. Agent sklei krawędzie, żeby pas się zapętlał, podepnie go do gry i pokaże zrzuty. Dopiero po Twojej ocenie robimy następne krainy, w tym samym czacie.

Sprawdź przed zapisaniem:
- tło nad przedmiotami jest przezroczyste (szachownica w podglądzie);
- dół obrazu to pełny pas ziemi aż do dolnej krawędzi;
- na lewej i prawej krawędzi jest sama ziemia na tej samej wysokości;
- nie ma napisów, ludzi ani zwierząt.

---

## Prompt główny

```
You are a senior environment painter for GROMNICA, a dark gothic 2D side-scrolling soulslike set in Polish folk horror, 17th-18th century, under an eclipsed black sun that never sets. I will ask for PARALLAX LAYERS of game backgrounds, one image at a time. Each region has a reference screenshot from the game that I will attach: match its colors, light and mood exactly, so the new layers sit in front of that painting as if they were part of it.

STYLE
- High-definition hand-painted 2D game art: rich digital oil painting, crisp edges, visible fine brushwork, realistic materials.
- NOT pixel art, no 3D render look, no photo, no anime, no cartoon outlines.
- Use haze for distance, never lens blur. Pure side view, camera at ground level.
- Light: red-gold glow of the eclipse from the upper right, thin warm rim light on right-facing edges.
- The game is played in front of these layers: keep them darker and calmer than the reference painting, no bright spots.

EVERY LAYER
- Landscape 1536x1024, fully transparent above the objects (real alpha, clean edges, no glow or halo).
- A solid strip of ground at the bottom, from the ground line down to the bottom edge of the image.
- Objects stand on that ground in a few separate groups with empty gaps between them.
- The left and right edges show only plain ground at exactly the same height, so the image can repeat sideways without a seam.

MIDDLE LAYER: ground line 67% from the top. Objects rise at most 35% of the image height above the ground. Darker than the reference painting, details still readable, light haze.
NEAR LAYER: ground line 79% from the top, the ground almost black. Only a few large shapes, at least 40% of the width stays empty. Objects rise at most 55% of the image height above the ground. Very dark, sharp silhouettes, painted texture barely visible, thin red-gold rim light on right edges.

RULES
- No text, logos, UI, signatures, watermarks, frames or borders.
- No people, no animals, no creatures.
- No lit candles, lanterns or fires.

Reply "Ready" and wait.
```

---

## Knieja Zabłąkanych

Środkowy pas (`knieja_srodek.png`):
```
MIDDLE LAYER for "Forest of the Lost" (reference attached): a dark primeval beech and spruce forest in the Carpathian foothills. On mossy forest floor: groups of straight spruce and grey beech trunks (only their lower parts, cut by the top of the objects zone), a fallen mossy log, a small wooden wayside shrine on a post, ferns, a few red votive ribbons on low branches, mist between the trunks.
```

Bliski pas (`knieja_blisko.png`):
```
NEAR LAYER for "Forest of the Lost" (reference attached): a huge old beech trunk with roots like claws, a broken spruce stump with bracket fungi, a tangle of roots arching out of the ground, a leaning birch. Very dark silhouettes on a dark mossy ground.
```

## Żupa Łez

Środkowy pas (`zupa_srodek.png`):
```
MIDDLE LAYER for "Salt Mine of Tears" (reference attached): inside an old royal salt mine, the floor is grey salt rock. Groups of wooden mine supports with crossbeams, a salt-carved niche with a small saint figure, a wooden barrel and rope winch, piles of salt blocks, a dull brine pool. Salt is dull grey-white, never shiny.
```

Bliski pas (`zupa_blisko.png`):
```
NEAR LAYER for "Salt Mine of Tears" (reference attached): a massive timber support post with an angled brace, a broken mine cart, a thick salt pillar carved by water, a heap of salt rubble with an old shovel. Very dark silhouettes on a dark salt floor.
```

## Czarne Połoniny

Środkowy pas (`poloniny_srodek.png`):
```
MIDDLE LAYER for "Black Meadows" (reference attached): October in the Bieszczady mountains. On golden mountain meadow: a small wooden Orthodox church (cerkiew) with a shingled dome, a lone rowan tree with red berries, a split-rail fence, haystacks on poles, a charcoal kiln mound, a wooden roadside cross with an embroidered towel.
```

Bliski pas (`poloniny_blisko.png`):
```
NEAR LAYER for "Black Meadows" (reference attached): a wind-bent old beech, a grey boulder with lichen, a tall wayside cross, tall golden grass bent by the wind, a heap of charred logs. Very dark silhouettes on a dark meadow ground.
```

## Jura, Doliny pod wapieniem

Środkowy pas (`jura_srodek.png`):
```
MIDDLE LAYER for "Valleys under the Limestone" (reference attached): white-grey limestone rocks and needles rising from the valley floor, an autumn oak grove, a ruined stone wall of a castle, a burnt monastery wall with a gothic window, a stone wayside cross.
```

Bliski pas (`jura_blisko.png`):
```
NEAR LAYER for "Valleys under the Limestone" (reference attached): a tall limestone rock overgrown with ivy, a twisted old oak, a broken charred monastery gate, a heap of fallen stones with dry ferns. Very dark silhouettes on dark ground.
```

## Pieniny, Przełom Dunajca

Środkowy pas (`pieniny_srodek.png`):
```
MIDDLE LAYER for "Dunajec Gorge" (reference attached): the river bank between grey limestone cliffs. Groups of dark pines, wooden log rafts pulled up on the gravel, a raftsman's wooden hut, river stones, reeds, low mist over the ground.
```

Bliski pas (`pieniny_blisko.png`):
```
NEAR LAYER for "Dunajec Gorge" (reference attached): a crooked pine growing out of a rock, a large mossy river boulder, a wooden mooring post with ropes, tall reeds and sedge. Very dark silhouettes on a dark gravel bank.
```

## Tatry

Środkowy pas (`tatry_srodek.png`):
```
MIDDLE LAYER for "The Tatras" (reference attached): high granite mountains in early winter. On snowy rocky ground: dwarf mountain pines, granite boulders with snow caps, a wooden shepherd's hut (szałas) with a shingle roof, a stone cairn, a wooden cross on a rock.
```

Bliski pas (`tatry_blisko.png`):
```
NEAR LAYER for "The Tatras" (reference attached): a tall spruce heavy with snow, a large granite block with a snow cap, a wind-torn stone pine, dry grass sticking out of snow. Very dark silhouettes on dark snowy ground.
```

## Źródło Wisły

Środkowy pas (`zrodlo_srodek.png`):
```
MIDDLE LAYER for "Springs of the Vistula" (reference attached): wet spruce forest of Babia Góra and Barania Góra. On mossy ground: groups of spruce trunks, a small wooden shrine with a tin roof, mossy rocks with a thin stream between them, butterbur leaves, a fallen trunk over a brook.
```

Bliski pas (`zrodlo_blisko.png`):
```
NEAR LAYER for "Springs of the Vistula" (reference attached): a huge spruce with roots gripping a rock, a moss-covered boulder dripping water, a broken stump, wet ferns. Very dark silhouettes on dark wet ground.
```
