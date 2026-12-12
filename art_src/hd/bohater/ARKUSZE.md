# Kat Pokutnik HD: arkusze ruchu

**Stan: A–E gotowe i w grze (12.12.2026). Do zrobienia został tylko F, atak wirowy.**

Każdy arkusz to **przemalowanie** starego, pikselowego arkusza. Pozy, wielkość i siatka już pasują do gry, więc generator ma zmienić tylko sposób malowania. A–E to 40 klatek `HERO` w `game.js`, F to nowy atak wirowy.

## Jak pracować

1. Otwórz **nowy czat** w ChatGPT.
2. Dołącz `art_src/hd/bohater/wzor.png` i wklej **Prompt startowy**. Poczekaj na „Ready”.
3. Dołącz pikselowy arkusz `art_src/bohater/bohater_A.png` i wklej **Prompt A**.
4. Zapisz wynik jako PNG: `art_src/hd/bohater/bohater_A.png`. **Zatrzymaj się i pokaż go agentowi.** Sprawdzi w grze, czy ruch i wielkość pasują.
5. Dopiero po akceptacji A zrób B, C, D i E tak samo, w tym samym czacie. Za każdym razem dołącz pikselowy arkusz o tej samej literze.
6. F nie ma pikselowego wzoru. Dołącz do niego gotowy arkusz HD B.

Gdy postać zacznie się zmieniać, dołącz `wzor.png` jeszcze raz i napisz: `Same sheet, but match the attached reference exactly: helmet, crown of thorns, armor plates, tabard, sword.`

### Kontrola (30 sekund)

- [ ] Jest osiem postaci, cztery na górze i cztery na dole, i żadna nie jest ucięta.
- [ ] Wszystkie są tej samej wielkości i patrzą w prawo (oprócz F).
- [ ] Na każdej jest hełm z cierniami i szeroki, tępo zakończony miecz.
- [ ] Nie ma napisów, linii, cieni, iskier ani smug.
- [ ] Tło jest przezroczyste.

---

## Prompt startowy

Dołącz: `art_src/hd/bohater/wzor.png`

```
You are a senior 2D game animator and painter. The attached image is the approved design of the hero of GROMNICA, the Penitent Executioner. In this chat you will repaint his old pixel-art animation sheets in this exact high-definition hand-painted look. I will attach one old sheet at a time.

ALWAYS THE SAME CHARACTER
Flat-topped great helm with one horizontal eye slit, iron crown of thorns with dripped candle wax, red scarf, layered chipped steel plates with warm worn edges, long torn red cape, rope belt, torn off-white tabard with a red cross, one small lantern with a lit candle and one small brass bell hanging at the belt, huge broad sword with a square blunt tip, red wrapped grip and blood-stained lower end. The crown of thorns, the lantern and the square tip must be visible in every frame where that part of him is visible.

HOW TO REPAINT A SHEET
- Use the old sheet only for pose, position and scale. Use the approved design for everything else.
- Keep every pose, facing direction, body position and character height from the old sheet. Do not enlarge the figures to fill the cells. The empty space around them is needed.
- Keep his proportions from the old sheet so all sheets match each other.
- Crisp oil-painted detail, readable at small size: strong silhouette, clear separation between helm, armor, cape and sword. No visible pixels, no dithering, no blur.
- Light from the upper right, the same in all frames.

TECHNICAL
- Canvas 1536x1024, four equal columns and two equal rows, eight frames in reading order. Each cell is 384x512. Nothing crosses into another cell.
- The ground line is 460 px from the top of each cell. The lowest point of the figure touches it.
- Standing height about 224 px from sole to top of helm.
- Real transparent background. No ground, cast shadow, glow, sparks, motion trails, slash effects, text, numbers, grid lines or borders. The game adds effects itself.

Reply "Ready" and wait for the first sheet.
```

## Prompt A: spoczynek i bieg

Dołącz: `art_src/bohater/bohater_A.png`

```
SHEET A. Repaint the attached old sheet with the approved design.
Top row, quiet breathing loop, both hands resting on the upright sword: 1 neutral, 2 chest and shoulders slightly raised, 3 highest point of the breath with the cape drifting a little to the left, 4 settling back. Feet and sword stay in exactly the same place in all four frames, only the upper body and the cloth move.
Bottom row, heavy run to the right, body leaning forward, sword held low behind him, cape streaming to the left: 1 near leg reaches forward and lands, 2 legs pass under the body, 3 the OTHER leg, the far one, reaches forward and lands, 4 legs pass again with the near knee raised. Correct the old sheet here: the leading leg must change between frames 1 and 3. Keep the head at almost the same height.
```

## Prompt B: pierwszy i drugi cios

Dołącz: `art_src/bohater/bohater_B.png`

```
SHEET B. Repaint the attached old sheet with the approved design. Both hands on the grip where the pose allows it.
Top row, first attack, a descending cut: 1 windup with the sword raised behind the head, 2 the sword swings up and forward, 3 low lunge with the blade driven down in front, 4 recovery, still low.
Bottom row, second attack, a horizontal sweep: 1 coiled with the sword pulled back across the body, 2 the blade starts forward at waist height, 3 full reach with the blade straight and horizontal at chest height to the right, 4 follow-through with the sword behind him.
The sword has the same length and width in every frame.
```

## Prompt C: trzeci cios i atak w powietrzu

Dołącz: `art_src/bohater/bohater_C.png`

```
SHEET C. Repaint the attached old sheet with the approved design.
Top row, heavy finishing blow: 1 sword held straight up overhead with both hands, 2 the blade starts to fall, body stepping forward, 3 impact in a deep lunge with the square tip at the ground in front of him, 4 slow recovery. Do not paint the sparks that are visible in frame 3 of the old sheet.
Bottom row, attack in mid-air: 1 knees pulled up with the sword drawn back, 2 body curled with the sword swinging overhead, 3 blade slashing down in front, 4 blade pointing straight down under him. In these four frames he is in the air. Keep each figure at the same height inside the cell as in the old sheet, so in frames 3 and 4 the sword may be the lowest point.
```

## Prompt D: przewrót, skok i parowanie

Dołącz: `art_src/bohater/bohater_D.png`

```
SHEET D. Repaint the attached old sheet with the approved design.
Top row, forward roll to the right: 1 crouching with the sword close to the body, 2 rolled into a ball over the shoulder, 3 upside down with the boots in the air, 4 rising on one knee. The figure stays compact and the cape wraps around the roll.
Bottom row, four separate poses: 1 jumping up with the cape trailing below, 2 falling with the cape blown upward, 3 defensive guard with the sword held vertically in front of him, 4 the same guard braced harder at the moment of deflecting a blow, with the blade pushed slightly forward. Do not paint the white star that is visible in frame 4 of the old sheet.
```

## Prompt E: trafienie, modlitwa i śmierć

Dołącz: `art_src/bohater/bohater_E.png`

```
SHEET E. Repaint the attached old sheet with the approved design.
Top row: 1 hit, head thrown back and body recoiling to the left, 2 regaining balance, leaning on the sword, 3 down on one knee with the sword planted in front, 4 kneeling in prayer with the helm bowed and both hands on the grip, lit softly by his own lantern.
Bottom row, death: 1 staggering, hanging on the planted sword, 2 both knees give way, 3 falling forward onto his hands with the sword on the ground, 4 lying still on the ground with the cape spread over him and the sword beside him. Sad and quiet, no gore, no pool of blood.
```

## Prompt F: atak wirowy (nowy)

Dołącz: `art_src/hd/bohater/wzor.png` i gotowy `art_src/hd/bohater/bohater_B.png`

```
SHEET F, a new animation. Use the attached finished sheet B for the exact scale, proportions and painting style.
Whirlwind attack: one full turn of the body around a vertical axis in eight equal steps of 45 degrees, arms stretched out, the huge sword held horizontally at chest height, knees bent. The feet stay at the same spot, the body axis stays in the center of each cell at x=192.
Top row: 1 facing right with the sword pointing right, 2 facing right and partly away from us with the sword pointing away into the distance and to the right, 3 seen from behind with the sword pointing directly away from us and mostly hidden by the body, 4 facing left and partly away with the sword pointing away and to the left.
Bottom row: 5 facing left with the sword pointing left, 6 facing left and partly toward us with the sword coming toward us and to the left, 7 facing us with the sword pointing at us, strongly foreshortened, 8 facing right and partly toward us with the sword coming toward us and to the right, ready to continue into frame 1.
The cape always trails behind the rotation and opens wide. No motion blur and no slash arcs.
```

---

## Dla agenta: kontrola przed wdrożeniem

- Sprawdź linię stóp (460 px), oś tułowia, wysokość (224 px = 56 jednostek × 4) i ciągłość ruchu. Generator rzadko trafia w siatkę idealnie, więc wytnij każdą postać osobno i wyrównaj do klatki pikselowej o tym samym numerze.
- W C sprawdź przesunięcia `HERO.drop` dla klatek 22 i 23.
- Zachowaj układ atlasu (8 kolumn × 5 wierszy). F wymaga osobnego wiersza i mechaniki.
