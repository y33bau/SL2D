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

## Później: bohater HD

Zlecać dopiero po zaakceptowaniu tła. Obecny bohater w grze to wygładzona wersja pikselowa, czyli rozwiązanie tymczasowe.

Najpierw jeden obraz wzorcowy (`art_src/hd/bohater/wzor.png`). Dołącz do czatu `art_src/bohater/pokutnik_ciernie.png`:

```
Repaint the attached knight as high-definition hand-painted 2D game art in the style of this chat. Keep the design exactly: great helm with an iron crown of thorns and dried wax, layered worn steel armor with blood stains, long tattered red cape, rope belt, torn white tabard with a red cross, one lit candle in a lantern and a small bell at the belt, huge square-tipped executioner's sword. Pure side view facing right, standing, full body with the whole sword and cape visible. Natural game-sprite proportions, not bulky. Crisp edges, no visible pixels. Transparent background, no ground shadow. Portrait 1024x1536.
```

Po akceptacji wzoru agent przygotuje prompty na arkusze ruchu (bieg, trzy ciosy, atak wirowy, przewrót i reszta).
