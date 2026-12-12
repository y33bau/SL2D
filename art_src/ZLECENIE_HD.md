# Gromnica HD: zlecenie grafik malowanych

Od 12.12.2026 gra przechodzi z pikseli na ostre, malowane 2D. Ten plik zastępuje style z `ZLECENIE.md` (tam zostaje opis starej, pikselowej wersji).

Prompty są po angielsku, bo generator lepiej ich słucha. Najpierw robimy **tło**, potem bohatera.

## Jak pracować

1. Otwórz **nowy czat** w ChatGPT. Nie używaj starego, bo będzie wracał do pikseli.
2. Wklej **Prompt główny**. Poczekaj na odpowiedź „Ready”.
3. Wklej **Krok 0** i dopracuj ten jeden obraz, aż będzie Ci się podobał. To wzór dla całej krainy.
4. Dopiero potem, w tym samym czacie, zrób warstwy 1–4, po jednej.
5. Pobierz pliki jako **PNG** i wrzuć do folderu `art_src/hd/tlo1/` pod podanymi nazwami.

Resztę robi agent: wycina, skleja krawędzie, żeby tło się powtarzało, podpina do gry i pokazuje zrzuty.

Sprawdź przed wysłaniem: brak widocznych pikseli, brak napisów, brak ludzi, obraz nie jest rozmyty, a warstwy 2–4 mają przezroczyste tło.

---

## Prompt główny

```
You are a senior environment and character painter for GROMNICA, a dark gothic 2D side-scrolling soulslike. I will ask for one asset at a time. Keep the style identical in every image of this chat.

WORLD
Polish folk horror, 17th-18th century countryside under an eclipsed black sun that never sets. Wooden churches with onion-dome bell towers, roadside shrines with candles, wayside crosses, village cemeteries, peat swamps, willows, burnt thatched cottages, ash falling like snow. Themes: grief, penance, holy candles, bells, decay. Beautiful, quiet and sad, not gory.

STYLE
- High-definition hand-painted 2D game art: rich digital oil painting, crisp edges, visible fine brushwork, realistic materials (old wood, thatch, wet mud, stone).
- NOT pixel art: no visible pixels, no dithering, no blocky edges. No 3D render look, no photo, no anime, no thick cartoon outlines.
- Sharp and detailed at 100% zoom. Use haze for distance, never lens blur.
- Pure side view, camera at ground level.
- Colors: near-black plum and brown shadows, maroon, rust red, ember orange, muted gold, pale ash, cold steel grey. Cyan is reserved for spirits only.
- Light: red-gold glow of the eclipse from the upper right, thin warm rim light on right-facing edges.
- The game is played in front of the backgrounds: keep them dark and calm in the lower half, with the brightest values in the sky.

RULES
- No text, logos, UI, signatures, watermarks, frames or borders.
- No people or creatures unless I ask.
- When I ask for a transparent asset, use real alpha transparency with clean edges and no glow or halo around the shape.
- Landscape, 1536x1024, highest quality.

Reply "Ready" and wait.
```

---

## Krok 0: obraz wzorcowy (`wzor.png`)

```
STYLE KEY for the first area, "Crossroads of Ashes". One complete opaque painting showing how the finished game background looks with all layers together.
- Sky with heavy ash clouds and the eclipsed sun (black disc, thin gold ring, red-orange corona) at 60% from the left and 25% from the top.
- Far away: misty hills with two small wooden churches with onion-dome towers, a windmill and thin poplars.
- Middle distance: a burnt Polish village, wattle fences, leaning cemetery crosses with small tin roofs, a weeping willow over dark water.
- The lowest 20% is a dark, simple strip of ground, because the playable road will cover it.
- Clear depth: far = hazy and pale red, near = darker and sharper.
```

## Warstwa 1: niebo (`niebo.png`), nieprzezroczyste

```
LAYER 1 of 4: SKY only, opaque, matching the style key exactly. Heavy ash clouds lit from below in dark red, the eclipsed sun at 60% from the left and 25% from the top, its ring about 14% of the image height. The horizon glow sits 60-65% from the top, then the sky fades to dark maroon haze at the bottom. No ground, hills, trees, buildings or birds.
```

## Warstwa 2: daleki plan (`daleko.png`), przezroczysty

```
LAYER 2 of 4: FAR LAYER, transparent background, matching the style key exactly. Misty rolling hills filling the bottom of the image, hill line about 58% from the top, with two small wooden churches with onion-dome towers, a post windmill, thatched cottages, a row of poplars and a lone cross, widely spaced. Hazy, low contrast, dusty red. Buildings rise at most 15% of the image height above the hills. Solid below the hill line down to the bottom edge, fully transparent above. The left and right edges must be plain hill at the same height, so the image can repeat sideways.
```

## Warstwa 3: środkowy plan (`srodek.png`), przezroczysty

```
LAYER 3 of 4: MIDDLE LAYER, transparent background, matching the style key exactly. Uneven muddy ground, its line about 67% from the top, solid down to the bottom edge. On it, in 4-5 groups with empty gaps between them: a burnt cottage with a charred roof frame, a leaning cemetery cross with a small tin roof, a broken wattle fence, a weeping willow over dark water, crooked bare trees, tall dry reeds. Objects rise at most 35% of the image height above the ground. Darker than the far layer, details still readable, a few faint embers in the ruins. Fully transparent above the objects. Plain ground at the same height on the left and right edges.
```

## Warstwa 4: bliski plan (`blisko.png`), przezroczysty

```
LAYER 4 of 4: NEAR LAYER, right behind the player, transparent background, matching the style key exactly. Ground line about 79% from the top, solid and almost black down to the bottom edge. Only a few large shapes with wide gaps (at least 40% of the width stays empty): a massive gnarled oak with exposed roots, a ruined stone church arch, a tall wooden roadside cross with an unlit lantern, a few sunken gravestones. Very dark, sharp silhouettes with painted bark and stone barely visible and a thin red-gold rim light on right edges. Objects rise at most 55% of the image height above the ground. Fully transparent elsewhere. Plain ground at the same height on the left and right edges.
```

---

## Kolejność prac

| Co | Stan |
| --- | --- |
| Tło Rozstajów: wzór i 4 warstwy | gotowe, w grze |
| Wzór bohatera | gotowy |
| Ruchy bohatera A–E | gotowe, w grze |
| **1. Atak wirowy (arkusz F)** | **teraz**, prompt w `art_src/hd/bohater/ARKUSZE.md` |
| Dzwon, gromnica i kapliczka | gotowe, w grze |
| Mamuna | grafika gotowa w `art_src/hd/mamuna/`, czeka na podpięcie |

---

## Pakiet 2: rekwizyty

Dzwon i świeczki to ostatnie wygładzone piksele w otoczeniu, a kapliczka jest pożyczona z NightBrand.

Nowy czat: dołącz `art_src/hd/tlo1/wzor.png`, wklej „Prompt główny” z góry tego pliku, potem prompty poniżej. Folder: `art_src/hd/rekwizyty/`.

### Kapliczka (`kapliczka_zgaszona.png`, `kapliczka_zapalona.png`)

```
PROP: a Polish roadside shrine (kapliczka) in the painting style of the attached scene. Weathered dark oak post with braces, standing on a few mossy stones. On top a small wooden house-shaped box with a shingled roof and a small iron cross, and in its open niche a worn carved figure of a grieving saint. A faded red ribbon tied to the post, old wax dripping from the ledge, three thick candles on the ledge. This version is UNLIT: cold, dark, thin smoke-blackened wicks. Straight side-on front view, no perspective tilt. Full object visible with empty space around it, its base touching the bottom edge of the image. Real transparent background, no ground, no cast shadow, no glow. Portrait 1024x1536.
```

```
Exactly the same shrine, same size, same position, same angle and same details. Only one change: the three candles are now burning and light the niche, the saint and the edges of the roof with warm gold light. Keep the light on the object itself, with no glow painted on the transparent background.
```

### Dzwon (`dzwon.png`)

```
PROP: an old village bell in the painting style of the attached scene. A free-standing frame of two thick weathered oak posts with braces and a small shingled roof. Under it hangs one heavy, cracked, darkened bronze bell with a worn relief of a candle and a frayed rope hanging from the clapper. Straight front view, symmetrical, no perspective tilt. Full object visible with empty space around it, posts touching the bottom edge of the image. Real transparent background, no ground, no cast shadow. Square 1024x1024.
```

### Gromnica: ikona leczenia (`gromnica.png`)

```
ICON SHEET: two versions of the same holy candle (gromnica) side by side in two equal halves, in the painting style of the attached scene. A tall cream wax candle tied with a dark red ribbon. Left half: whole and burning with a small bright flame. Right half: burnt down to a short dark stub with cold wax drips, no flame, the same ribbon. Both stand on the same line and have the same width. Bold, simple shapes that stay readable at 30 pixels tall. Real transparent background, no glow around the flame. Square 1024x1024.
```

---

## Pakiet 3: Mamuna

Nowy czat z „Promptem głównym”. Folder: `art_src/hd/mamuna/`.

### Krok A: wzór (`wzor.png`)

Dołącz: `art_src/mamuna/mamuna_projekt.png`

```
Repaint the attached pixel-art creature as high-definition hand-painted 2D game art in the style of this chat. She is the Mamuna, a swamp spirit of Polish folklore who steals children: a tall, thin, hunched woman with long wet dark hair, grey-pale skin, a torn off-white burial shift, long bony fingers, and an empty wicker cradle tied to her back with rope. Keep the design and the silhouette of the original. Tragic and unsettling, not gory, no nudity. Pure side view facing right, standing, full body visible. Crisp edges, no visible pixels. Real transparent background, no ground shadow. Portrait 1024x1536.
```

### Krok B: arkusz ruchu (`mamuna_arkusz.png`)

Dołącz: gotowy `art_src/hd/mamuna/wzor.png` i `art_src/mamuna/mamuna_arkusz.png`

```
Repaint the attached old pixel-art animation sheet with the approved painted design. Use the old sheet only for pose, position and scale, and the approved design for everything else.
Top row, slow shuffling walk to the right: 1 contact, 2 passing, 3 contact with the OTHER leg, 4 passing. Bottom row: 1 windup with both claws raised, 2 lunging claw swipe forward, 3 hit and recoiling, 4 collapsed dead on the ground.
Canvas 1536x1024, four equal columns and two equal rows, each cell 384x512, ground line 460 px from the top of each cell, figure height the same as in the old sheet. Do not enlarge the figures. Nothing crosses into another cell. Real transparent background. No ground, shadow, effects, text, numbers or grid lines.
```
