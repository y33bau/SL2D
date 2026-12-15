# Gromnica: Kat od nowa w Nano Banana, próbny arkusz

Nowi wrogowie z Nano Banana są malowani gęściej i mroczniej niż Kat z ChatGPT. Kat jest krępy, ma dużą głowę i wygląda jak figurka z filcu. Robimy **jeden próbny arkusz**: 4 klatki spoczynku i 12 klatek biegu. Gra pokaże go obok starego Kata i nowych wrogów. Dopiero wtedy decydujemy o pozostałych ~9 arkuszach.

Kat ma zostać tym samym Katem: siwa potargana broda, drewniana półmaska, czerwony kaptur z rysimi uszami, futro rysia na ramieniu z mosiężną głową rysia, latarnia z gromnicą przy piersi, topór z plecionym trzonkiem i znakiem Welesa na ostrzu, okrągła tarcza w czerwone pasy na plecach, połatany kożuch, pas z mosiężną klamrą, dzwonek, bursztynowy różaniec, haftowany fartuch z czerwonym rombem, owijane łydki. Zmieniamy tylko **sposób malowania i proporcje**: dorosły, realistyczny mężczyzna zamiast figurki.

Prompty są po angielsku, bo generator lepiej ich słucha.

## Jak pracować

1. Wejdź na gemini.google.com, **nowy czat**, tworzenie obrazów (Nano Banana).
2. Wklej **Prompt główny**, poczekaj na „Ready”.
3. Dołącz trzy pliki z folderu `Kat Gemini`: `wzór Kat obecny.png`, `wzór stylu Krukarz.png`, `wzór Jura.jpg`. Wklej **Wzór postaci**.
4. Oceń wzór. Gdy Kat nie przypomina siebie, popraw zdaniem („Same character, but the beard longer…”). Gdy jest dobry, zapisz go jako `kat_wzor.png` w folderze `Kat Gemini`.
5. Dołącz zatwierdzony wzór i wklej **Arkusz próbny**. Zapisz jako `kat_proba.png` w tym samym folderze.
6. Napisz agentowi. Podepnie bieg i spoczynek do gry i pokaże starego i nowego Kata obok siebie.

Sprawdź arkusz:
- 16 postaci w 4 rzędach po 4, zawsze ten sam Kat, ta sama wielkość, patrzy w prawo;
- w biegu nogi naprawdę się zmieniają: w klatkach 5–10 z przodu jest bliższa noga, w 11–16 dalsza;
- latarnia zostaje w lewej dłoni przy piersi, topór w prawej, tarcza na plecach;
- tło przezroczyste (albo jednolita purpura #FF00FF), bez podłogi i cienia.

Najczęstsze poprawki:
- „Keep exactly the same character in all 16 frames, same size, same colors.”
- „Pure side view facing right in every frame.”
- „Realistic adult proportions, head about one seventh of the body height, not a chibi or a figurine.”
- „Real transparent background (alpha channel), PNG, no checkerboard pattern.”

---

## Prompt główny

```
You are a senior character artist for GROMNICA, a dark gothic 2D side-scrolling soulslike set in Polish folk horror, 17th-18th century, under an eclipsed black sun that never sets. I will ask you to repaint the HERO of the game: first a character reference, then a 16-frame animation sheet of the same character. Keep the style identical in every image of this chat.

STYLE
- High-definition hand-painted 2D game art: rich digital oil painting, crisp edges, visible fine brushwork, realistic worn materials (felted wool, sheepskin, lynx fur, leather, rusted iron, brass, wood). Match the painting style of the attached Krukarz enemy sheet exactly.
- NOT pixel art, no 3D render look, no clay or felt figurine look, no anime, no cartoon outlines, no chibi proportions. Realistic adult proportions: the head is about one seventh of the body height.
- Light: red-gold glow of the eclipse from the upper right, thin warm rim light on right-facing edges, deep shadows; the candle in his lantern lights his chest and beard from below.
- Mood: penance, grief, endurance. A tired old executioner who keeps walking.

EVERY IMAGE
- Pure side view, the character faces RIGHT.
- Real transparent background (alpha channel), saved as PNG. Do NOT paint a checkerboard pattern. No floor, no cast shadow, no scenery.
- No text, numbers, logos, UI, frames, borders or watermarks.

Reply "Ready" and wait.
```

## Wzór postaci

```
CHARACTER REFERENCE of the hero, KAT (the Executioner), repainted. The first attached image is the CURRENT design: keep every element of it, but paint him as a real, tall, broad-shouldered old man in the style of the second attached image (the Krukarz enemy). The third image shows the game world for colors.

Keep: a deep red felted hood with two small lynx-ear tufts and a woven ochre border; a weathered dark wooden half-mask over the eyes and nose with a small carved sign on the forehead; a long, matted grey-white beard reaching the chest; a grey spotted lynx pelt over the left shoulder fastened with a small brass lynx head; a brass lantern with a lit church candle held at the chest in his LEFT hand; a bearded axe with a braided leather grip and the sign of Veles engraved on the blade in his RIGHT hand; a round wooden shield with red diagonal stripes and brass studs on his back; a long patched brown sheepskin coat with fleece trim and visible stitching; a leather belt with a brass buckle, a small brass bell and a string of amber prayer beads; an embroidered linen apron with a red diamond pattern; grey trousers and wrapped leather boots.

One full-body figure, standing at rest, slightly hunched under the weight, centered, filling about 80% of the image height. Square image 1:1.
```

## Arkusz próbny

```
ANIMATION SHEET of the same KAT (the approved reference attached), 16 frames. Square image 1:1, highest resolution. A grid of 4 columns and 4 rows, no visible grid lines, one pose per cell, read left to right, top to bottom. The same character, same size, same colors in every cell, always facing right. In every cell the feet stand on the same ground line at 90% of the cell height. At least 8% empty margin to every cell border: the axe, beard and coat never cross into the next cell.

Row 1, REST (a slow breathing loop): 1 standing, lantern at the chest, axe hanging, 2 breathing in, shoulders rising, beard lifting slightly, 3 breathing out, head lowering a little, 4 back to frame 1, the candle flame flickering.

Rows 2 to 4, RUN (one full loop of two strides, a heavy determined run, body leaning forward, lantern held close to the chest, axe swinging low in the right hand, coat flapping behind):
5 the NEAR leg (the right leg, closest to the viewer) lands in front, heel touching the ground, far leg behind,
6 weight on the near leg, knee bent, body lowest,
7 the far leg passes forward under the body,
8 pushing off the near leg, far knee high in front,
9 both feet in the air, body highest, coat lifted,
10 the far leg reaching forward, about to land,
11 the FAR leg (the left leg, behind, darker in shadow) lands in front, heel touching the ground, near leg behind,
12 weight on the far leg, knee bent, body lowest,
13 the near leg passes forward under the body,
14 pushing off the far leg, near knee high in front,
15 both feet in the air, body highest,
16 the near leg reaching forward, about to land.
Frames 5-10 and 11-16 are mirror steps: the legs change, the arms swing in the opposite direction, the head stays level with a small bob.
```
