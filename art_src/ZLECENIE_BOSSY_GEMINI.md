# Gromnica: bossowie w Gemini (Nano Banana), po 64 klatki

Bossowie mają się wyróżniać na tle zwykłych wrogów. Zwykły wróg ma 16 klatek i trzy ruchy. Boss dostaje **64 klatki**: po 32 na każdą fazę. Każda faza ma chód, cztery ataki, ruch specjalny i zmianę miejsca, czyli sześć różnych akcji. W drugiej fazie boss zmienia postać i ma nowe ruchy, a nie tylko szybsze stare.

Prompty są po angielsku, bo generator lepiej ich słucha.

| Boss | Kraina | Faza I | Faza II |
| --- | --- | --- | --- |
| Strzyga | Rozstaje | unosząca się panna w całunie | pełzająca bestia na czworakach |
| Słona Wdowa | Żupa | królowa w welonie z koroną soli | sól rozsadza ją od środka, kryształy z pleców |
| Leszy | Knieja | pochylony dąb z dzwonem w piersi | pęknięty dzwon świeci, korzenie się rozrywają |
| Pani Połonin | Połoniny | kobieta z zasłoniętymi oczami, z kosą | bez opaski, unosi się w wirze traw |
| Kantor | Jura | stary kantor ze śpiewnikiem | tlące się szaty, płonący śpiewnik |
| Flisak | Pieniny | flisak z długim drągiem | utopiec z bosakiem, oblepiony wodorostami |
| Opętany Gazda | Tatry | stary gazda z ciupagą | opętany, chmury burzowe uwiązane na plecach |
| Matka Niepogody | Źródło (Diablak) | stara wiedźma z kosturem | szata zmienia się w chmurę deszczową |

**Odbicie Kata nie potrzebuje arkuszy.** Gra rysuje je z klatek Kata, więc nowy wygląd ma już od przemalowania Kata.

## Jak pracować

Pliki do dołączania są w folderze **`Bossy Gemini`** w folderze gry:
- `styl.png` to arkusz nowego wroga (Pokutnik), wzór stylu dla wszystkich bossów;
- folder `stare` zawiera obecne arkusze każdego bossa, wzór postaci.

Każdy boss to **jeden nowy czat** i sześć obrazów:

1. Wejdź na gemini.google.com i otwórz **nowy czat**. Wybierz tworzenie obrazów (Nano Banana).
2. Wklej **Prompt główny**. Poczekaj na odpowiedź „Ready”.
3. **Wzór fazy I.** Dołącz `styl.png` i stary arkusz bossa z folderu `stare`. Wklej prompt wzoru. Gdy wygląd jest dobry, zapisz go jako np. `strzyga_wzor1.png`.
4. **Arkusz 1a.** Dołącz zatwierdzony wzór fazy I i wklej prompt arkusza 1a. Zapisz jako `strzyga_1a.png`.
5. **Arkusz 1b.** Dołącz ten sam wzór i wklej prompt 1b. Zapisz jako `strzyga_1b.png`.
6. **Wzór fazy II.** Dołącz wzór fazy I i wklej prompt wzoru fazy II. Zapisz jako `strzyga_wzor2.png`.
7. **Arkusze 2a i 2b** tak samo, z wzorem fazy II.

Zapisuj wszystko w folderze `Bossy Gemini` i napisz agentowi, który boss jest gotowy. Agent wytnie klatki, ustawi stopy na jednej linii i napisze walkę od nowa pod nowe ruchy.

Kolejność bossów dowolna, ale polecam zacząć od **Strzygi**. Każdy gracz walczy z nią najpierw.

Sprawdź każdy arkusz przed zapisaniem:
- jest dokładnie 16 postaci w 4 rzędach po 4;
- w każdej klatce to ta sama postać, ten sam strój, ta sama wielkość;
- postać zawsze patrzy w prawo;
- tło jest naprawdę przezroczyste: w podglądzie Windows widać czarne albo białe tło okna, a nie namalowaną szachownicę;
- plik jest w PNG;
- postać nie dotyka brzegu swojego pola i nie wchodzi w pole obok;
- nie ma napisów, numerów, ramek ani efektów (błyskawic, wody, ognia, smug), bo efekty gra dokłada sama.

Najczęstsze poprawki do wklejenia:
- „Keep exactly the same character in all 16 frames, same size, same colors.”
- „All frames facing right, feet on the same ground line in every cell.”
- „Real transparent background (alpha channel), PNG, no checkerboard pattern, no shadow, no floor.”
- „Exactly 4 rows and 4 columns, one pose per cell, no numbers.”
- „Each row is one continuous motion: four clearly different poses, not four similar ones.”

---

## Prompt główny

```
You are a senior character artist for GROMNICA, a dark gothic 2D side-scrolling soulslike set in Polish folk horror, 17th-18th century, under an eclipsed black sun that never sets. I will ask for one BOSS: a character reference for its first form, two 16-frame animation sheets, then a reference for its second, transformed form and two more sheets. Keep the style identical in every image of this chat and match the attached style sheet.

STYLE
- High-definition hand-painted 2D game art: rich digital oil painting, crisp edges, visible fine brushwork, realistic worn materials (wool, linen, leather, rusted iron, wet hair, bark, salt crystals).
- NOT pixel art, no 3D render look, no anime, no cartoon outlines, no chibi proportions.
- Light: red-gold glow of the eclipse from the upper right, thin warm rim light on right-facing edges, deep shadows.
- Mood: mourning, penance, decay. A boss must look powerful, larger and more imposing than a common enemy. Unsettling but not gory. No blood splashes, no exposed organs.

EVERY IMAGE
- Pure side view, the character faces RIGHT.
- Real transparent background (alpha channel), saved as PNG. Do NOT paint a checkerboard pattern. No floor, no cast shadow, no scenery, no background color.
- No visual effects: no lightning, no water splashes, no fire, no motion streaks, no glow clouds. Only the character and what it holds or wears. The game adds effects itself.
- Clean soft edges on hair, cloth, leaves and mist, without any colored halo.
- No text, numbers, logos, UI, frames, borders or watermarks.

CHARACTER REFERENCE: one full-body figure, standing at rest, centered, filling about 80% of the image height. Square image 1:1.

ANIMATION SHEET: square image 1:1, highest resolution. A grid of 4 columns and 4 rows, 16 cells, no visible grid lines. One pose per cell, read left to right, top to bottom. EACH ROW IS ONE CONTINUOUS MOTION in four clearly different stages: anticipation, action, peak, follow-through. The same character, same size, same colors in every cell, always facing right. In every cell the feet stand on the same ground line at 90% of the cell height (flying or hovering characters float just above it). At least 8% empty margin to every cell border: no weapon, hair or cloth crosses into the next cell.

Reply "Ready" and wait.
```

---

## 1. Strzyga, „Ta o dwóch duszach” (Rozstaje)

**Jak ma walczyć.**
- **Faza I.** Strzyga płynie nad ziemią i ma serię trzech cięć pazurami, które da się sparować. Szarżuje przez arenę, wtedy trzeba przeskoczyć albo zrobić unik. Unosi się nad Katem i spada na niego. Jej krzyk odpycha, a gardą się go nie zatrzyma. Ma też chwyt, który trzeba ominąć unikiem. Z nieba woła promienie.
- **Faza II.** Pełza na czworakach i ma serię szybkich pazurów. Skacze przez całą arenę, a potem z wysoka spada na Kata. Wiruje włosami wokół siebie. Pierwsza dusza, półprzezroczysta, walczy obok niej i rzuca promienie z nieba. Z tego bierze się „dwie dusze”.

### Wzór fazy I (dołącz `styl.png` i `stare/strzyga_1.png`)
```
CHARACTER REFERENCE for the boss STRZYGA, "She of Two Souls", first form. A tall gaunt young woman, a dead bride risen from the grave, floating a little above the ground: long wild black hair streaked with dark red, pale grey face with sunken eyes, a torn ivory burial dress turned into long ragged layers that trail behind her like feathers, dark red ribbons, long thin arms ending in red claw-like fingers. Sorrowful and terrifying. Palette: bone ivory, dark crimson, black hair, pale skin. Keep her recognizable from the attached old sheet, painted in the style of the attached style sheet.
```

### Arkusz 1a (dołącz wzór fazy I)
```
ANIMATION SHEET of the same STRZYGA, first form (reference attached), 16 frames:
Row 1, floating forward: 1 hovering at rest, head bowed, 2 drifting forward, dress trailing, 3 drifting with arms swaying, 4 hovering, head lifting to look right.
Row 2, triple claw combo: 5 right claw pulled back high, 6 slashing diagonally down to the right, 7 backhand slash with the left claw across the body, 8 both claws raised overhead for the final downward rake.
Row 3, charge across the arena: 9 compressed low, hair gathered, 10 springing forward, 11 lunging horizontally far right, body stretched, hair streaming far behind, 12 braking, bowed and exhausted.
Row 4, rise and dive: 13 rising up, arms spread wide, 14 hovering high, looking down, claws ready, 15 diving steeply down-right, claws first, 16 landed in a deep crouch, claws in the ground.
```

### Arkusz 1b (dołącz wzór fazy I)
```
ANIMATION SHEET of the same STRZYGA, first form (reference attached), 16 frames:
Row 1, wail: 17 hunched, drawing breath, 18 head thrown back, 19 screaming forward with the mouth wide open, hair and dress blown back, 20 still screaming, arms spread.
Row 2, grab: 21 coiled, one hand open and reaching back, 22 lunging forward, hand open wide, 23 hand closed into a fist lifted high as if holding someone, 24 throwing the fist forward and down.
Row 3, calling rays from the sky: 25 head lowered, hands at the chest, 26 claws lifted toward the sky, 27 head back, arms fully raised, 28 arms sweeping down to the sides.
Row 4: 29 hit, recoiling backward, 30 stunned, slumped and swaying, 31 transformation begins: clutching her head, bending forward in pain, 32 transformation: arched backward, falling to all fours.
```

### Wzór fazy II (dołącz wzór fazy I)
```
CHARACTER REFERENCE for the same STRZYGA, second form (first form attached): her second soul has taken the body. She now crawls low on all fours like a feral spider-woman, never standing upright: the same black red-streaked hair now wild and longer, the burial dress torn into sharp ragged strips, elbows and knees bent high, long red claws on hands and feet, pale grey skin cracked, glowing pale eyes. Lower and wider than the first form, about half her height.
```

### Arkusz 2a (dołącz wzór fazy II)
```
ANIMATION SHEET of the same STRZYGA, second form (reference attached), 16 frames:
Row 1, skittering crawl: 1 crouched at rest, head twitching, 2 right hand forward, 3 legs drawn up, 4 left hand forward.
Row 2, claw flurry: 5 rearing up on the knees, both claws back, 6 slashing with the right claw, 7 slashing with the left claw, 8 raking up from the ground with both claws.
Row 3, leap across the arena: 9 coiled very low, 10 airborne in a long arc, body stretched, 11 descending claws first, 12 landing low, claws scraping.
Row 4, low dash: 13 compressed, hair gathered, 14 springing forward, 15 sliding on the belly far right, claws ahead, 16 stopping, head up.
```

### Arkusz 2b (dołącz wzór fazy II)
```
ANIMATION SHEET of the same STRZYGA, second form (reference attached), 16 frames:
Row 1, leap up and drop: 17 crouched, looking up, 18 leaping straight up, limbs pulled in, 19 falling head first, claws spread down, 20 slammed into the ground, crouched.
Row 2, hair whirl: 21 head lowered, 22 spinning, hair whipping around her in a wide circle, 23 spinning, hair on the other side, 24 stopped, hair settling.
Row 3, summoning scream: 25 head down, 26 rearing up on the knees, 27 claws raised to the sky, 28 head thrown back screaming.
Row 4: 29 hit, recoiling, 30 stunned, flat on the belly, 31 death: rising on the knees, reaching to the sky, 32 death: collapsed, the dress and hair falling apart like ash.
```

---

## 2. Słona Wdowa (Żupa)

**Jak ma walczyć.**
- **Faza I.** Wdowa sunie, robi zamach szponami i pchnięcie welonem na daleko. Z ziemi wyrastają solne słupy. Zalewa arenę falą solanki, którą trzeba przeskoczyć. Zrzuca deszcz soli i znika, by stanąć za Katem.
- **Faza II.** Sól rozsadza ją od środka. Tnie kryształowymi ostrzami z rąk i strzela solnymi odłamkami. Obraca się jak wir soli. Wbija ręce w ziemię i podnosi rząd kolców. Zostawia za sobą solny posąg siebie, który wybucha.

### Wzór fazy I (dołącz `styl.png` i `stare/wdowa.png`)
```
CHARACTER REFERENCE for the boss SŁONA WDOWA, "the Salt Widow", first form: a grieving widow of a Wieliczka-like salt mine whose tears turned to salt. A tall skeletal queen with a bone-pale face, a crown of sharp white salt crystals, a long dark translucent veil, a blackened navy and gold tattered mourning dress, long pale hands with thin fingers. She glides rather than walks. Palette: navy black, tarnished gold, salt white, pale teal brine. Keep her recognizable from the attached old sheet, painted in the style of the attached style sheet.
```

### Arkusz 1a
```
ANIMATION SHEET of the same SALT WIDOW, first form (reference attached), 16 frames:
Row 1, gliding: 1 at rest, head bowed, 2 gliding forward, veil billowing, 3 gliding, chin rising, 4 gliding, hands slightly raised.
Row 2, claw sweep: 5 arms pulled back, 6 leaning forward, coiled, 7 both claws sweeping horizontally far right, 8 follow-through low.
Row 3, veil thrust: 9 gathering the veil in one hand, 10 pulling it back, 11 whipping the veil straight forward like a long blade, 12 pulling it back.
Row 4, salt pillars: 13 kneeling, palms on the ground, 14 pressing down, head bowed, 15 rising sharply, arms lifting, 16 standing tall, arms raised.
```

### Arkusz 1b
```
ANIMATION SHEET of the same SALT WIDOW, first form (reference attached), 16 frames:
Row 1, brine wave: 17 bending, scooping low with both hands, 18 lifting both hands, 19 thrusting both palms forward low, 20 bowed, exhausted.
Row 2, salt rain: 21 hands at the chest, 22 hands lifted, 23 both arms straight up, head back, 24 hands spreading as if releasing a flock.
Row 3, vanishing: 25 wrapping herself in the veil, 26 fully wrapped, only the crown visible, 27 unwrapping, 28 standing, veil falling back.
Row 4: 29 hit, recoiling, 30 stunned, bent, holding her face, 31 transformation begins: falling to her knees, cracks spreading over her, 32 transformation: arms thrown wide, salt crystals bursting from her back.
```

### Wzór fazy II (dołącz wzór fazy I)
```
CHARACTER REFERENCE for the same SALT WIDOW, second form (first form attached): the salt has broken out of her. The veil is gone, her dress is torn, large white and pale pink salt crystals grow from her back, shoulders and forearms like jagged wings and blades, her skin cracked like a salt crust, the crown grown taller and sharper. Taller and wider than the first form, standing upright.
```

### Arkusz 2a
```
ANIMATION SHEET of the same SALT WIDOW, second form (reference attached), 16 frames:
Row 1, heavy walk: 1 at rest, 2 right foot forward, 3 feet together, crystals swaying, 4 left foot forward.
Row 2, crystal blade combo: 5 crystal arm raised behind, 6 slashing down to the right, 7 second arm slashing up, 8 both arms crossed after the cut.
Row 3, salt shards: 9 turning the shoulder back, 10 crystals on the back flaring open, 11 swinging the arm forward, flinging shards, 12 recovering.
Row 4, salt whirl: 13 arms spread wide, 14 spinning, 15 spinning, seen from the back, 16 stopping, crouched.
```

### Arkusz 2b
```
ANIMATION SHEET of the same SALT WIDOW, second form (reference attached), 16 frames:
Row 1, spike row: 17 both crystal arms raised, 18 driving both arms into the ground, 19 leaning forward, arms deep in the ground, 20 pulling the arms out.
Row 2, salt statue: 21 standing still, arms crossed on the chest, 22 stepping aside out of her own crust, 23 the empty crust standing alone, she half out of it, 24 standing apart, pointing at it.
Row 3, lunge: 25 crouched, 26 leaping forward low, 27 landing with a crystal arm stabbing forward, 28 pulling back.
Row 4: 29 hit, crystals chipping, 30 stunned, kneeling, 31 death: kneeling, crystals crumbling, 32 death: a heap of salt with the crown on top.
```

---

## 3. Leszy, „Ten, który niesie dzwon” (Knieja)

**Jak ma walczyć.**
- **Faza I.** Leszy uderza ramieniem w ziemię i zamiata nisko, co trzeba przeskoczyć. Wypuszcza korzenie spod ziemi pod Katem. Bije w dzwon, a fala odpycha. Rzuca kłodą. Zapada się w ziemię i wyrasta w innym miejscu.
- **Faza II.** Dzwon pęka i świeci od środka. Leszy wykonuje serię trzech ciosów rękami jak gałęziami, chwyta Kata korzeniami i przyciąga go do siebie. Wpada w szał biegu przez arenę. Wbija się w ziemię, a wokół niego wyrastają kolce. Ostatnim uderzeniem w dzwon tworzy wielką falę, którą trzeba ominąć unikiem.

### Wzór fazy I (dołącz `styl.png` i `stare/leszy.png`)
```
CHARACTER REFERENCE for the boss LESZY, "He Who Carries the Bell", first form: a massive hunched ancient forest spirit made of gnarled oak, a bare crown of branches tied with red ribbons, hanging grey moss, long claw-like wooden arms reaching the ground, root feet, and one heavy old bronze church bell hanging inside the hollow of his torso, caged by roots. Twice as tall as a man. Palette: dark bark brown, moss green, dull bronze, faded red ribbons. Keep him recognizable from the attached old sheet, painted in the style of the attached style sheet.
```

### Arkusz 1a
```
ANIMATION SHEET of the same LESZY, first form (reference attached), 16 frames:
Row 1, lumbering walk: 1 at rest, hunched, 2 right root foot forward, arms swinging, 3 feet together, 4 left root foot forward.
Row 2, arm slam: 5 arm pulled back, 6 arm raised high overhead, 7 arm slammed down to the ground far right, 8 crouched low, arm still in the ground.
Row 3, low sweep: 9 twisting the body back, arm low behind, 10 sweeping the arm low across the ground in front, 11 arm fully extended right at ankle height, 12 pulling the arm back.
Row 4, roots from below: 13 both hands pressed into the ground, 14 leaning forward, fingers sinking in, 15 pulling up hard, 16 standing, arms raised.
```

### Arkusz 1b
```
ANIMATION SHEET of the same LESZY, first form (reference attached), 16 frames:
Row 1, bell strike: 17 curled protectively around his bell, 18 straightening, 19 striking his own bell with a fist, chest thrust forward, 20 bell swinging, arms wide.
Row 2, log throw: 21 bending to lift a broken log, 22 holding the log over his head, 23 throwing it forward, 24 follow-through, empty hands forward.
Row 3, sinking into the ground: 25 kneeling, 26 sunk to the waist, only the bell and crown visible, 27 rising again, 28 standing.
Row 4: 29 hit, recoiling, bark chips flying, 30 stunned, swaying, 31 transformation begins: clutching the bell, 32 transformation: the bell cracked, chest torn open, arms flung wide.
```

### Wzór fazy II (dołącz wzór fazy I)
```
CHARACTER REFERENCE for the same LESZY, second form (first form attached): the bell inside him is cracked and glows from within with a deep amber light seen through the cracks, his root cage torn open, the moss burned black, branches of the crown twisted into antlers, arms longer and thinner like grasping branches. Taller and more upright than the first form, menacing.
```

### Arkusz 2a
```
ANIMATION SHEET of the same LESZY, second form (reference attached), 16 frames:
Row 1, fast stride: 1 at rest, 2 right foot forward, leaning, 3 in mid-step, 4 left foot forward.
Row 2, branch combo: 5 right arm raised, 6 right arm slashing down, 7 left arm slashing across, 8 both arms stabbing forward.
Row 3, root grab: 9 arm thrust forward, fingers spreading into roots, 10 roots reaching far right, 11 roots clenched as if holding someone, 12 pulling them back to his chest.
Row 4, rampage: 13 head down like a charging bull, 14 running forward, 15 running, arms flailing, 16 skidding to a stop.
```

### Arkusz 2b
```
ANIMATION SHEET of the same LESZY, second form (reference attached), 16 frames:
Row 1, spike circle: 17 raising both arms high, 18 driving both arms down into the ground, 19 crouched, arms buried, 20 rising.
Row 2, great bell toll: 21 both hands gripping the cracked bell, 22 tearing the cage open wider, 23 chest thrust forward, bell swinging, head back, 24 bent forward, exhausted.
Row 3, leap: 25 crouched, 26 airborne, arms spread, 27 landing heavily, 28 rising.
Row 4: 29 hit, recoiling, 30 stunned, leaning on one arm, 31 death: falling forward, branches breaking, 32 death: a heap of broken wood with the cracked bell on top.
```

---

## 4. Pani Połonin (Połoniny)

**Jak ma walczyć.**
- **Faza I.** Pani Połonin tnie kosą w dwóch cięciach i robi niskie koszenie, które trzeba przeskoczyć. Szarżuje z wiatrem. Ciska sierp, który wraca do niej jak bumerang. Krąży z wiatrem i zmienia miejsce.
- **Faza II.** Zdejmuje opaskę. Unosi się w wirze traw i atakuje kosą z powietrza. Robi trąbę powietrzną, która ciągnie Kata. Spada z góry. Zasypuje arenę złotą trawą, w której chowa się ostrze.

### Wzór fazy I (dołącz `styl.png` i `stare/pani.png`)
```
CHARACTER REFERENCE for the boss PANI POŁONIN, "the Lady of the Meadows", first form: a tall blindfolded young woman of the Bieszczady mountain meadows, a long white linen dress with red Boyko embroidery, a long red sash blowing in the wind, a wreath of dry golden grass in her long dark hair, barefoot, holding a long old scythe. Calm, cold and graceful. Palette: linen white, rust red embroidery, autumn gold grass, cold dusk blue. Keep her recognizable from the attached old sheet, painted in the style of the attached style sheet.
```

### Arkusz 1a
```
ANIMATION SHEET of the same LADY OF THE MEADOWS, first form (reference attached), 16 frames:
Row 1, walking against the wind: 1 at rest, scythe upright, 2 right foot forward, sash blowing, 3 feet together, 4 left foot forward.
Row 2, double scythe cut: 5 scythe raised over the shoulder, 6 cutting diagonally down to the right, 7 turning, scythe swung back, 8 cutting up to the right.
Row 3, low mowing: 9 scythe held low behind, body twisted, 10 mowing low across the ground, 11 scythe at full reach right, blade at ankle height, 12 follow-through.
Row 4, charge with the wind: 13 leaning forward, scythe held back, 14 running, hair and sash streaming, 15 lunging, scythe thrust forward, 16 stopping.
```

### Arkusz 1b
```
ANIMATION SHEET of the same LADY OF THE MEADOWS, first form (reference attached), 16 frames:
Row 1, sickle throw: 17 drawing a small sickle from her sash, 18 arm back, 19 throwing it forward, 20 open hand waiting for it to return.
Row 2, wind circle: 21 arms spread, 22 turning on the spot, 23 seen from the back while turning, 24 stopping, scythe ready.
Row 3, calling the wind: 25 head lowered, 26 hand raised, 27 both arms raised, hair lifted, 28 arms coming down.
Row 4: 29 hit, recoiling, 30 stunned, leaning on the scythe, 31 transformation begins: hands on the blindfold, 32 transformation: tearing the blindfold off, head thrown back.
```

### Wzór fazy II (dołącz wzór fazy I)
```
CHARACTER REFERENCE for the same LADY OF THE MEADOWS, second form (first form attached): the blindfold is gone and her eyes are pale and empty, she floats above the ground, her hair has turned into long blades of golden grass moving in the wind, the dress and sash torn into long strips, the scythe longer and blackened. Taller and more terrible than the first form.
```

### Arkusz 2a
```
ANIMATION SHEET of the same LADY OF THE MEADOWS, second form (reference attached), 16 frames:
Row 1, floating forward: 1 hovering, scythe held low, 2 drifting, 3 drifting, hair whipping, 4 hovering, looking right.
Row 2, air scythe combo: 5 scythe raised behind, 6 cut down to the right, 7 spinning cut, 8 cut up to the right.
Row 3, whirlwind: 9 arms spread, 10 spinning fast, 11 spinning, seen from the back, 12 arms reaching forward, pulling.
Row 4, drop from above: 13 rising high, scythe raised, 14 hovering high, 15 diving down, scythe first, 16 landed, scythe in the ground.
```

### Arkusz 2b
```
ANIMATION SHEET of the same LADY OF THE MEADOWS, second form (reference attached), 16 frames:
Row 1, grass storm: 17 hands at the chest, 18 throwing both arms open, 19 arms wide, head back, 20 arms lowering.
Row 2, sweeping thrust: 21 scythe pulled back at the hip, 22 thrusting the scythe far forward, 23 at full reach, 24 pulling back.
Row 3, backward glide: 25 crouched in the air, 26 gliding backward, 27 gliding, scythe raised, 28 stopping, ready.
Row 4: 29 hit, recoiling, 30 stunned, sinking low, 31 death: kneeling, hair falling, 32 death: lying in the grass, the scythe beside her.
```

---

## 5. Kantor, „Strażnik ostatniej zwrotki” (Jura)

**Jak ma walczyć.**
- **Faza I.** Kantor uderza śpiewnikiem i wskazuje Kata, a w to miejsce spada słup popiołu. Śpiewa, a chór wokół niego zmusza do uniku. Rzuca płonące kartki. Odstępuje o krok i nuci.
- **Faza II.** Szaty się tlą, a śpiewnik płonie. Kantor smaga ognistą stułą jak biczem i rozsiewa falę popiołu po ziemi. Jego chór woła trzy kolumny ognia naraz. Rzuca się na Kata ze śpiewnikiem nad głową. Ostatnią zwrotkę śpiewa w miejscu: trzeba podejść i przerwać pieśń.

### Wzór fazy I (dołącz `styl.png` i `stare/kantor.png`)
```
CHARACTER REFERENCE for the boss KANTOR, "Keeper of the Last Verse", first form: a very old, thin church cantor of a burned monastery in the Polish Jura, long thin white hair, deeply lined grey face, a long ragged linen cope with faded red embroidery over a dark cassock, a long stole hanging from the neck, holding a heavy old hymnal bound in leather and brass. Stooped, sad, dignified. Palette: ash grey, burnt linen, faded red, dark brown leather, candle gold. Keep him recognizable from the attached old sheet, painted in the style of the attached style sheet.
```

### Arkusz 1a
```
ANIMATION SHEET of the same KANTOR, first form (reference attached), 16 frames:
Row 1, slow walk: 1 at rest, hymnal held to the chest, 2 right foot forward, 3 feet together, 4 left foot forward.
Row 2, hymnal strike: 5 hymnal raised in both hands, 6 swinging it down to the right, 7 backhand swing, 8 holding it in front, bent.
Row 3, pointing judgement: 9 opening the hymnal, 10 raising one hand, 11 pointing a long finger far right, 12 lowering the hand.
Row 4, singing: 13 breathing in, head raised, 14 singing, mouth open, hymnal held open, 15 singing, arms spread, 16 bowing his head.
```

### Arkusz 1b
```
ANIMATION SHEET of the same KANTOR, first form (reference attached), 16 frames:
Row 1, throwing pages: 17 tearing pages from the hymnal, 18 arm back, 19 throwing the pages forward, 20 empty hand forward.
Row 2, stepping back: 21 stepping back, 22 stepping back again, hymnal raised, 23 standing, humming, eyes closed, 24 looking up.
Row 3, calling the choir: 25 head bowed, 26 hands raised, 27 arms wide, head back, 28 arms coming down.
Row 4: 29 hit, recoiling, 30 stunned, coughing ash, 31 transformation begins: the hymnal catching fire in his hands, 32 transformation: holding the burning hymnal high, the cope smouldering.
```

### Wzór fazy II (dołącz wzór fazy I)
```
CHARACTER REFERENCE for the same KANTOR, second form (first form attached): his cope and cassock are smouldering with glowing ember edges, ash falling from his sleeves, his eyes glowing like coals, the stole now a long burning ribbon he holds like a whip, the hymnal open and burning in his other hand. He stands upright, no longer stooped, taller and fierce. Do not paint flames as separate effects: only glowing embers on the cloth and the burning book.
```

### Arkusz 2a
```
ANIMATION SHEET of the same KANTOR, second form (reference attached), 16 frames:
Row 1, striding: 1 at rest, 2 right foot forward, 3 feet together, 4 left foot forward.
Row 2, stole lash: 5 stole drawn back, 6 lashing it forward like a whip, 7 stole fully extended right, 8 pulling it back.
Row 3, ash wave: 9 kneeling, 10 sweeping one hand along the ground, 11 standing, arm extended forward low, 12 rising.
Row 4, leap with the hymnal: 13 crouched, 14 leaping, hymnal raised overhead, 15 slamming the hymnal down, 16 bent over after the blow.
```

### Arkusz 2b
```
ANIMATION SHEET of the same KANTOR, second form (reference attached), 16 frames:
Row 1, three pillars: 17 head bowed, 18 both arms raised, 19 arms spread wide, singing, 20 arms down.
Row 2, last verse: 21 kneeling, hymnal open on the knees, 22 singing to the sky, 23 singing, hands on the book, 24 singing, trembling.
Row 3, double lash: 25 stole raised, 26 lash down, 27 lash across, 28 recovering.
Row 4: 29 hit, recoiling, embers falling, 30 stunned, kneeling, 31 death: holding the burnt hymnal to the chest, 32 death: collapsed in grey ash, the hymnal closed beside him.
```

---

## 6. Flisak (Pieniny)

**Jak ma walczyć.**
- **Faza I.** Flisak pcha drągiem na daleko i zamiata nim nisko. Uderza z góry. Odpycha się drągiem i skacze nad Katem. Wbija drąg w ziemię i robi wokół niego obrót.
- **Faza II.** Zmienia się w utopca. Bosakiem zaczepia Kata i ciągnie go. Pluje wodą. Rzuca drągiem jak oszczepem i biegnie po niego. Zalewa ziemię falą, którą trzeba przeskoczyć. Nurkuje w wodę, by wynurzyć się obok Kata.

### Wzór fazy I (dołącz `styl.png` i `stare/flisak.png`)
```
CHARACTER REFERENCE for the boss FLISAK, "the Raftsman", first form: an old drowned raftsman of the Dunajec gorge in the Pieniny, a round black felt highlander hat, long grey wet hair and beard, a dark embroidered highlander vest over a soaked linen shirt, white felt trousers, leather moccasins, holding a very long wooden raft pole. Lean, strong, water dripping. Palette: wet linen white, dark wool, grey-green river, dark wood. Keep him recognizable from the attached old sheet, painted in the style of the attached style sheet.
```

### Arkusz 1a
```
ANIMATION SHEET of the same FLISAK, first form (reference attached), 16 frames:
Row 1, walk: 1 at rest, leaning on the pole, 2 right foot forward, 3 feet together, 4 left foot forward.
Row 2, long pole thrust: 5 pole pulled back at the hip, 6 lunging, pole thrust far right, 7 pole at full reach, 8 pulling back.
Row 3, low sweep: 9 pole swung low behind, 10 sweeping low across the ground, 11 pole at full reach right at ankle height, 12 follow-through.
Row 4, overhead blow: 13 pole raised high with both hands, 14 striking down, 15 pole hitting the ground in front, 16 lifting it again.
```

### Arkusz 1b
```
ANIMATION SHEET of the same FLISAK, first form (reference attached), 16 frames:
Row 1, pole vault: 17 planting the pole ahead, 18 vaulting up on it, body in the air, 19 high over the pole, 20 landing crouched.
Row 2, pole spin: 21 pole planted beside him, 22 swinging around it, legs out, 23 swinging, seen from the back, 24 landing.
Row 3, pushing off: 25 bracing on the pole, 26 pushing himself backward, 27 sliding back, 28 standing, ready.
Row 4: 29 hit, recoiling, 30 stunned, leaning on the pole, 31 transformation begins: falling to the knees, water pouring from him, 32 transformation: rising, weed hanging from him, the pole turned into a hook.
```

### Wzór fazy II (dołącz wzór fazy I)
```
CHARACTER REFERENCE for the same FLISAK, second form (first form attached): he has become a drowned water spirit, a topielec: grey-green swollen skin, the hat gone, long dark river weed hanging from his hair, beard and arms, the clothes rotted and dripping, pale glowing eyes, the raft pole now ending in a rusted iron boat hook. Taller and hunched forward, menacing.
```

### Arkusz 2a
```
ANIMATION SHEET of the same FLISAK, second form (reference attached), 16 frames:
Row 1, wading walk: 1 at rest, 2 right foot forward, 3 feet together, 4 left foot forward.
Row 2, hook pull: 5 hook pulled back, 6 hook thrown far forward, 7 hook at full reach, 8 pulling it back hard with both hands.
Row 3, water spit: 9 head back, 10 leaning forward, mouth open, 11 spitting forward, 12 wiping the mouth.
Row 4, javelin throw: 13 pole raised behind the shoulder, 14 throwing it forward, 15 empty-handed, 16 running forward to fetch it.
```

### Arkusz 2b
```
ANIMATION SHEET of the same FLISAK, second form (reference attached), 16 frames:
Row 1, flood: 17 both arms raised, 18 slamming both palms on the ground, 19 crouched, 20 rising.
Row 2, diving: 21 crouched, 22 sinking into the ground up to the waist, 23 only the head and hook visible, 24 rising out of the ground.
Row 3, hook combo: 25 hook swung down, 26 hook swung across, 27 hook thrust forward, 28 recovering.
Row 4: 29 hit, recoiling, 30 stunned, kneeling, 31 death: reaching to the sky, 32 death: lying in a heap of river weed, the hook beside him.
```

---

## 7. Opętany Gazda, „Ten, który wiąże chmury” (Tatry)

**Jak ma walczyć.**
- **Faza I.** Gazda tnie ciupagą w dwóch cięciach i robi skok z uderzeniem w ziemię. Ciska ciupagą, która wraca. Woła piorun w miejsce, gdzie stoi Kat. Odskakuje.
- **Faza II.** Gazda jest opętany i unosi się nad ziemią. Wykonuje serię piorunów w linii. Szarżuje jak burza. Ciągnie za sznury chmur i zwala grad. Wbija ciupagę w ziemię, a od niej rozchodzi się fala. Na koniec woła wielki piorun na całą arenę, przed którym chroni tylko jedno miejsce.

### Wzór fazy I (dołącz `styl.png` i `stare/gazda.png`)
```
CHARACTER REFERENCE for the boss OPĘTANY GAZDA, "He Who Binds the Clouds", first form: an old Tatra highland farmer, a wide black hat with an eagle feather and shells, long white shaggy hair and beard, a heavy sheepskin coat over a red embroidered cuha (wool cloak), white felt trousers, brass bells on the belt, holding a long ciupaga (shepherd's axe on a long staff). Strong despite his age. Palette: brown sheepskin, deep red wool, off-white felt, dull brass. Keep him recognizable from the attached old sheet, painted in the style of the attached style sheet.
```

### Arkusz 1a
```
ANIMATION SHEET of the same GAZDA, first form (reference attached), 16 frames:
Row 1, walk: 1 at rest, leaning on the ciupaga, 2 right foot forward, 3 feet together, 4 left foot forward.
Row 2, double cut: 5 ciupaga raised over the shoulder, 6 cut diagonally down to the right, 7 swung back, 8 cut up to the right.
Row 3, leaping slam: 9 crouched, ciupaga raised with both hands, 10 high in the air, 11 slamming the ciupaga into the ground, 12 kneeling after the blow.
Row 4, ciupaga throw: 13 arm back, 14 throwing it spinning forward, 15 empty hand waiting, 16 catching it.
```

### Arkusz 1b
```
ANIMATION SHEET of the same GAZDA, first form (reference attached), 16 frames:
Row 1, calling lightning: 17 ciupaga raised to the sky, 18 head back, shouting, 19 pointing the ciupaga far right, 20 lowering it.
Row 2, jump back: 21 crouched, 22 jumping backward, 23 in the air, 24 landing.
Row 3, stomp: 25 lifting one foot high, 26 stomping, bells swinging, 27 standing firm, 28 rising.
Row 4: 29 hit, recoiling, 30 stunned, leaning on the ciupaga, 31 transformation begins: head thrown back, arms twitching, 32 transformation: rising off the ground, arms spread, eyes white.
```

### Wzór fazy II (dołącz wzór fazy I)
```
CHARACTER REFERENCE for the same GAZDA, second form (first form attached): possessed by the storm, he floats above the ground, eyes blank white, the hat gone, white hair standing up, the coat torn, several thick ropes tied around his body run up behind his back as if holding dark storm clouds (paint only the ropes, not the clouds), the ciupaga blade blackened. Taller and more terrible than the first form.
```

### Arkusz 2a
```
ANIMATION SHEET of the same GAZDA, second form (reference attached), 16 frames:
Row 1, floating forward: 1 hovering at rest, 2 drifting, 3 drifting, ropes swinging, 4 hovering, looking right.
Row 2, lightning line: 5 ciupaga raised high, 6 swinging it down and forward, 7 ciupaga pointing far right, 8 recovering.
Row 3, storm charge: 9 leaning back, 10 rushing forward horizontally, 11 rushing, ciupaga forward, 12 stopping.
Row 4, pulling the clouds: 13 gripping the ropes, 14 pulling them hard, 15 pulling, leaning back, 16 releasing them.
```

### Arkusz 2b
```
ANIMATION SHEET of the same GAZDA, second form (reference attached), 16 frames:
Row 1, shock wave: 17 ciupaga raised with both hands, 18 driving it into the ground, 19 leaning on it, 20 pulling it out.
Row 2, great lightning: 21 both arms raised to the sky, 22 head back, mouth open, 23 arms spread, 24 arms falling.
Row 3, triple cut: 25 cut down, 26 cut across, 27 cut up, 28 recovering.
Row 4: 29 hit, recoiling, 30 stunned, sinking low, 31 death: falling to the ground, ropes snapping, 32 death: lying still, the ciupaga beside him.
```

---

## 8. Matka Niepogody (Diablak)

**Jak ma walczyć.**
- **Faza I.** Matka uderza kosturem w dwóch ciosach. Wskazuje Kata, a z chmury pada piorun. Robi falę wiatru, która spycha. Woła ptaki, które nadlatują rzędem. Zmienia miejsce w wirze.
- **Faza II.** Szata zmienia się w chmurę deszczową. Matka unosi się i wykonuje serię piorunów, zalewa ziemię ulewą i wiruje. Spada z góry. Robi ścianę deszczu z jedną przerwą, przez którą trzeba przejść.

### Wzór fazy I (dołącz `styl.png` i `stare/matka.png`)
```
CHARACTER REFERENCE for the boss MATKA NIEPOGODY, "Mother of Foul Weather", first form: an ancient weather witch of the Babia Góra peak, a tall stooped old woman wrapped in many layers of ragged grey and brown wool shawls, a hood of tangled hair and rags blown by the wind, small herb bundles and wax charms hanging from her belt, holding a twisted wooden staff with a hooked top. Her face mostly hidden. Palette: storm grey, wet brown wool, dirty white, a little sickly yellow. Keep her recognizable from the attached old sheet, painted in the style of the attached style sheet.
```

### Arkusz 1a
```
ANIMATION SHEET of the same MOTHER OF FOUL WEATHER, first form (reference attached), 16 frames:
Row 1, walking against the wind: 1 at rest, leaning on the staff, 2 right foot forward, 3 feet together, 4 left foot forward.
Row 2, staff strikes: 5 staff raised, 6 striking down to the right, 7 backhand swing, 8 staff held forward.
Row 3, pointing lightning: 9 raising the staff, 10 pointing a bony finger far right, 11 holding the point, 12 lowering the arm.
Row 4, wind gust: 13 arms pulled in, 14 throwing both hands forward, 15 hands open forward, shawls blown back, 16 lowering the hands.
```

### Arkusz 1b
```
ANIMATION SHEET of the same MOTHER OF FOUL WEATHER, first form (reference attached), 16 frames:
Row 1, calling birds: 17 head lowered, 18 arm raised high, 19 waving the arm forward, 20 lowering it.
Row 2, whirl away: 21 shawls wrapped around her, 22 spinning, 23 spinning, seen from the back, 24 standing again.
Row 3, staff into the ground: 25 staff raised with both hands, 26 driving it into the ground, 27 leaning on it, 28 pulling it out.
Row 4: 29 hit, recoiling, 30 stunned, bent, 31 transformation begins: arms raised, shawls lifting, 32 transformation: rising off the ground, shawls turning dark and heavy like rain clouds.
```

### Wzór fazy II (dołącz wzór fazy I)
```
CHARACTER REFERENCE for the same MOTHER OF FOUL WEATHER, second form (first form attached): she floats above the ground, the shawls below her waist have become a heavy dark grey mass like a rain cloud with ragged edges, her hair long and soaked, her face visible now, old and furious with pale eyes, long thin arms, the staff blackened. Taller than the first form.
```

### Arkusz 2a
```
ANIMATION SHEET of the same MOTHER OF FOUL WEATHER, second form (reference attached), 16 frames:
Row 1, floating forward: 1 hovering at rest, 2 drifting, 3 drifting, arms swaying, 4 hovering, looking right.
Row 2, lightning series: 5 staff raised, 6 pointing forward, 7 pointing further, 8 pointing furthest, leaning.
Row 3, downpour: 9 arms spread, 10 arms lifting, 11 arms high, head back, 12 arms falling.
Row 4, spinning storm: 13 arms wide, 14 spinning, 15 spinning, seen from the back, 16 stopping.
```

### Arkusz 2b
```
ANIMATION SHEET of the same MOTHER OF FOUL WEATHER, second form (reference attached), 16 frames:
Row 1, drop from above: 17 rising high, 18 hovering high, staff raised, 19 diving down, 20 landed, staff in the ground.
Row 2, wall of rain: 21 hands together at the chest, 22 parting the hands slowly, 23 arms wide apart, 24 lowering them.
Row 3, staff sweep: 25 staff swung back low, 26 sweeping it across low, 27 at full reach, 28 recovering.
Row 4: 29 hit, recoiling, 30 stunned, sinking low, 31 death: falling to her knees, 32 death: collapsed in wet grey shawls, the staff beside her.
```
