# Gromnica: nowe tła pięciu krain (Gemini)

**Po co to jest:** w Jurze, Pieninach, na Połoninach, w Tatrach i w Źródle Wisły tło składa się z trzech obrazów. Za Katem stoi panorama, a przed nią dwa pasy doliny. Te obrazy powstały osobno, więc mają inną linię horyzontu, inne światło i inną skalę. Do tego panoramy mają własne chaty i drzewa na pierwszym planie, które gryzą się z pasami. Teraz każda kraina dostaje komplet zrobiony w **jednym czacie**, żeby wszystko do siebie pasowało.

**Bez zmian zostają:** Rozstaje, Żupa, Knieja oraz pasy Żywca („Żywiec new 1/2”).

Prompty są po angielsku, bo generator lepiej ich słucha.

## Jak pracować

1. Każda kraina ma **osobny nowy czat** w Gemini.
2. Wklej **Prompt główny** i poczekaj na „Ready”.
3. Zrób **tła dalekie** (niebo, góry, horyzont), od pierwszego do ostatniego, w kolejności podanej przy krainie. Do każdego dołącz stary obraz z folderu `Tła Gemini/wzory/` (np. `Jura tło 1 - stare.jpg`). Gemini weźmie z niego układ i charakter miejsca, ale namaluje je od nowa.
4. Potem, **w tym samym czacie**, zrób **pasy** (środkowy i bliski) z promptów pod tłami.
5. Zapisz wszystko jako **PNG** w folderze `Tła Gemini/nowe/`, pod nazwami podanymi w nawiasach.
6. Pasy muszą mieć przezroczyste tło, tak jak w poprzednich pasach. Tła dalekie są pełnymi obrazami, bez przezroczystości.
7. Napisz agentowi, że kraina jest gotowa. On ją podepnie i pokaże zrzuty. Zacznij od **Pienin**, bo są najkrótsze i tam widać najwięcej. Następne krainy rób po ocenie.

Sprawdź przed zapisaniem:
- **tło dalekie:** horyzont mniej więcej w połowie wysokości; na dole tylko mgła i ciemna dolina, bez domów, drzew i kamieni na pierwszym planie; czarne słońce w prawym górnym rogu;
- **pas:** przezroczyste niebo; na dole pełny pas ziemi do dolnej krawędzi; na lewej i prawej krawędzi sama ziemia na tej samej wysokości;
- nigdzie nie ma napisów, ludzi ani zwierząt.

Jeśli obraz wyjdzie źle, napisz w tym samym czacie, co poprawić, np. „remove the house in the foreground, keep only distant mountains and mist”.

---

## Prompt główny

```
You are a senior environment painter for GROMNICA, a dark gothic 2D side-scrolling soulslike set in Polish folk horror, 17th-18th century, under an eclipsed black sun that never sets. In this chat we paint ONE region as a matching set: first several FAR BACKGROUNDS (sky and distant landscape), then two PARALLAX LAYERS that stand in front of them. Every image in this chat must share the same light, colors, haze, horizon height and scale, as if cut from one painting.

STYLE
- High-definition hand-painted 2D game art: rich digital oil painting, crisp edges, visible fine brushwork, realistic materials.
- NOT pixel art, no 3D render look, no photo, no anime, no cartoon outlines.
- Pure side view, camera at ground level, looking straight ahead. Use haze for distance, never lens blur.
- Sky: the black eclipsed sun with a thin red-gold corona in the upper right, its red-gold glow lights the clouds; the rest of the sky dark and heavy.
- Light comes from the upper right: thin warm rim light on right-facing edges, cool shadows on the left.
- The game is played in front of these images: keep them darker and calmer than a poster, no bright spots near the bottom half.

FAR BACKGROUND (when I say "FAR"):
- Landscape 16:9, a full painting without transparency.
- The horizon line or the foot of the distant mountains sits at 50% of the image height, in every FAR image of this chat.
- Only distant things: sky, clouds, mountains, rocks, distant forests, a far castle or church as a small silhouette.
- The bottom 30% is a dark misty valley floor dissolving into haze, empty: NO houses, trees, rocks, fences, water edges or paths in the foreground. Game layers will stand there.
- Neighbouring FAR images continue each other: same sky color and haze.
- I may attach an old picture of this place: keep its landmarks and mood, repaint it in this style, drop its foreground.

LAYER (when I say "MIDDLE" or "NEAR"):
- Landscape 3:2, fully transparent above the objects (real alpha, clean edges, no glow or halo).
- A solid strip of ground at the bottom, from the ground line down to the bottom edge.
- Objects stand on that ground in a few separate groups with empty gaps between them.
- The left and right edges show only plain ground at exactly the same height, so the image can repeat sideways without a seam.
- Objects use the same scale: a peasant hut is about as tall as 1/4 of the image height in MIDDLE, trees are taller than huts, crosses and fences smaller.
- MIDDLE: ground line 67% from the top. Objects rise at most 35% of the image height above the ground. Darker than the FAR images, details still readable, light haze in the same color as the FAR haze.
- NEAR: ground line 79% from the top, the ground almost black. Only a few large shapes, at least 40% of the width stays empty. Objects rise at most 55% of the image height above the ground. Very dark, sharp silhouettes, painted texture barely visible, thin red-gold rim light on right edges.

RULES
- No text, logos, UI, signatures, watermarks, frames or borders.
- No people, no animals, no creatures.
- No lit candles, lanterns or fires, no lit windows.

Reply "Ready" and wait.
```

---

## Pieniny, Przełom Dunajca (zacznij od tej)

Kolor krainy: zimna zieleń i szarość wapienia, mgła nad wodą, ciepłe złoto tylko przy słońcu. Obecne tło Trzech Koron jest za pomarańczowe, nowe ma pasować do reszty.

Tła dalekie:
```
FAR 1 of 3, "Dunajec Gorge" (old picture attached): a river gorge between tall grey limestone cliffs covered with dark pines, the river disappears into mist between the walls. Cold green-grey haze.
```
(`Pieniny tło 0.png`, wzór `Pieniny tło 0 - stare.jpg`)
```
FAR 2 of 3, "Sokolica" (old picture attached): a high limestone rock with a lone crooked pine on its top far across the river bend, forested hills behind it fading into mist. Same sky and haze as FAR 1.
```
(`Pieniny tło 1.png`, wzór `Pieniny tło 1 - stare.jpg`)
```
FAR 3 of 3, "Three Crowns" (old picture attached): the five limestone peaks of Trzy Korony rising above autumn forests on the horizon, the eclipse right above them. Keep the same cold green-grey haze as FAR 1 and 2, only the corona gives warm light.
```
(`Pieniny tło 2.png`, wzór `Pieniny tło 2 - stare.jpg`)

Pasy:
```
MIDDLE, "Dunajec Gorge": the gravel river bank. Groups of dark pines, wooden log rafts pulled up on the gravel, a raftsman's small wooden hut, river stones, reeds, low mist over the ground.
```
(`Pieniny 1.png`)
```
NEAR, "Dunajec Gorge": a crooked pine growing out of a rock, a large mossy river boulder, a wooden mooring post with ropes, tall reeds and sedge.
```
(`Pieniny 2.png`)

---

## Jura, Doliny pod wapieniem

Kolor krainy: jesienne złoto i rdza, biało-szary wapień, brązowa mgła. Środek drogi prowadzi przez grotę, a koniec przez wnętrze spalonego klasztoru. Te dwa miejsca mają własne pasy, bo las w jaskini wygląda dziwnie.

Tła dalekie:
```
FAR 1 of 5, "Valleys under the Limestone" (old picture attached): a wide autumn valley with white limestone needles and rocks, a small castle on a rock far away, oak forests in rust and gold. Brown-gold haze.
```
(`Jura tło 0.png`, wzór `Jura tło 0 - stare.jpg`)
```
FAR 2 of 5, "Ruined Castle" (old picture attached): the ruins of a stone castle on a limestone hill on the horizon, broken towers and walls, autumn oaks below in the mist. Same sky and haze as FAR 1.
```
(`Jura tło 1.png`, wzór `Jura tło 1 - stare.jpg`)
```
FAR 3 of 5, "The Grotto" (old picture attached): inside a large limestone cave: the far wall of the cave with dripstones, a dark underground pool far away, one cold shaft of light falling from a hole in the ceiling. No sky. The horizon is the foot of the far cave wall at 50% height.
```
(`Jura tło 2.png`, wzór `Jura tło 2 - stare.jpg`)
```
FAR 4 of 5, "Burnt Monastery" (old picture attached): a burnt stone monastery with a broken church tower standing on a limestone rock far away, smoke still rising, autumn valley around it. Same sky and haze as FAR 1.
```
(`Jura tło 3.png`, wzór `Jura tło 3 - stare.jpg`)
```
FAR 5 of 5, "The Nave" (old picture attached): inside the burnt monastery church: the far wall of the nave with a gothic window, a charred organ loft and broken choir stalls, smoke and shafts of red-gold eclipse light through the burnt roof. The horizon is the foot of the far wall at 50% height.
```
(`Jura tło 4.png`, wzór `Jura tło 4 - stare.jpg`)

Pasy doliny:
```
MIDDLE, "Valleys under the Limestone": white-grey limestone rocks and needles rising from the valley floor, groups of autumn oaks, a ruined stone wall, a stone wayside cross.
```
(`Jura 1.png`)
```
NEAR, "Valleys under the Limestone": a tall limestone rock overgrown with ivy, a twisted old oak, a heap of fallen stones with dry ferns.
```
(`Jura 2.png`)

Pasy groty:
```
MIDDLE, "The Grotto": the cave floor of wet limestone. Groups of stalagmites, fallen rock blocks, a shallow dark puddle, thin dripstone columns joining the floor (cut by the top of the objects zone).
```
(`Jura grota 1.png`)
```
NEAR, "The Grotto": a thick stalagmite column, a large wet boulder, a cluster of sharp stalagmites. Very dark.
```
(`Jura grota 2.png`)

Pasy nawy:
```
MIDDLE, "The Nave": the stone floor of a burnt church. Charred wooden pews in groups, a fallen stone column, a broken wooden pulpit, scattered burnt beams and ash.
```
(`Jura nawa 1.png`)
```
NEAR, "The Nave": a massive stone pillar with burnt plaster, a fallen charred roof beam leaning on rubble, a broken stone baptismal font. Very dark.
```
(`Jura nawa 2.png`)

---

## Czarne Połoniny

Kolor krainy: październik w Bieszczadach, złote trawy, rdzawe buki, fioletowo-szare góry, ciepła mgła. Obecne panoramy mają chaty na pierwszym planie, które są mniejsze od krzyży z pasów. W nowych zostają tylko daleko na stokach.

Tła dalekie:
```
FAR 1 of 4, "Beech Woods" (old picture attached): an autumn beech forest on a slope, seen from a clearing: tall grey trunks fading into golden mist in the distance, rust leaves. Distant mountain ridge visible between the trees.
```
(`Połoniny tło 0.png`, wzór `Połoniny tło 0 - stare.jpg`)
```
FAR 2 of 4, "Village of Fires" (old picture attached): rolling Bieszczady hills, a few tiny wooden huts and thin smoke far away on the slopes, forests in rust and gold. Same sky and haze as FAR 1.
```
(`Połoniny tło 1.png`, wzór `Połoniny tło 1 - stare.jpg`)
```
FAR 3 of 4, "The Cerkiew" (old picture attached): a small wooden Orthodox church with shingled domes standing far away on a hill, hills and forests behind it. Same sky and haze as FAR 1.
```
(`Połoniny tło 2.png`, wzór `Połoniny tło 2 - stare.jpg`)
```
FAR 4 of 4, "Black Meadows" (old picture attached): the high bare ridges of the Bieszczady meadows (połoniny) on the horizon, golden grass, wide sky with the eclipse. Same haze as FAR 1.
```
(`Połoniny tło 3.png`, wzór `Połoniny tło 3 - stare.jpg`)

Pasy:
```
MIDDLE, "Black Meadows": golden mountain meadow. A lone rowan tree with red berries, a split-rail fence, haystacks on poles, a small wooden roadside cross with an embroidered towel, a low wooden hut with a shingle roof, a charcoal kiln mound.
```
(`Połoniny 1.png`)
```
NEAR, "Black Meadows": a wind-bent old beech, a grey boulder with lichen, tall golden grass bent by the wind, a heap of charred logs.
```
(`Połoniny 2.png`)

---

## Tatry

Kolor krainy: wczesna zima, szary granit, śnieg w zimnym niebieskim cieniu, czerwone niebo przy słońcu. Droga zaczyna się na Podhalu, w lesie, i wspina się ponad granicę drzew. Dlatego są dwie pary pasów: dolne do Hali, górne od Zawratu.

Tła dalekie:
```
FAR 1 of 7, "Podhale" (no picture): the green-grey Podhale valley with dark spruce forests, the jagged snowy wall of the Tatra mountains on the horizon. Cold blue-grey haze.
```
(`Tatry tło 0.png`)
```
FAR 2 of 7, "The Gorge" (old picture attached): a narrow valley between steep rock walls with spruces, a white waterfall far away. Same sky and haze as FAR 1.
```
(`Tatry tło 1.png`, wzór `Tatry tło 1 - stare.jpg`)
```
FAR 3 of 7, "The Sleeping Knight" (old picture attached): a long rocky mountain ridge with a sharp summit like a lying knight's profile, forests at its foot, snow on top.
```
(`Tatry tło 2.png`, wzór `Tatry tło 2 - stare.jpg`)
```
FAR 4 of 7, "The Hala" (old picture attached): a high mountain pasture far away with a few tiny shepherd huts, snowy peaks behind it.
```
(`Tatry tło 3.png`, wzór `Tatry tło 3 - stare.jpg`)
```
FAR 5 of 7, "The Pass" (old picture attached): sharp granite peaks and a high pass between them, snow and scree, clouds tearing on the ridges.
```
(`Tatry tło 4.png`, wzór `Tatry tło 4 - stare.jpg`)
```
FAR 6 of 7, "Sea Eye" (old picture attached): a dark mountain lake far away below a cirque of steep snowy peaks, the peaks reflected in still water. The lake sits at the 50% line, nothing in front of it.
```
(`Tatry tło 5.png`, wzór `Tatry tło 5 - stare.jpg`)
```
FAR 7 of 7, "Above the Clouds" (old picture attached): the highest snowy peaks rising above a sea of clouds, red sky with the eclipse.
```
(`Tatry tło 6.png`, wzór `Tatry tło 6 - stare.jpg`)

Pasy dolne (Podhale, wąwóz, hala):
```
MIDDLE, "Tatra Valleys": rocky ground with thin snow. Groups of tall spruces, a wooden shepherd's hut (szałas) with a shingle roof, a split-rail fence, granite boulders, a small wooden cross on a rock.
```
(`Tatry 1.png`)
```
NEAR, "Tatra Valleys": a tall spruce heavy with snow, a large granite block, dry grass sticking out of thin snow.
```
(`Tatry 2.png`)

Pasy górne (przełęcz, staw, szczyty):
```
MIDDLE, "Tatra Heights": high granite scree above the tree line. Groups of dwarf mountain pines under snow, granite boulders with snow caps, a stone cairn, a wooden cross on a rock. Snow is shaded blue-grey, never flat white.
```
(`Tatry gory 1.png`)
```
NEAR, "Tatra Heights": a huge granite block with a snow cap, a wind-torn stone pine, sharp rocks with icicles.
```
(`Tatry gory 2.png`)

---

## Źródło Wisły

Kolor krainy: mokry świerkowy las, mech, szaroniebieska mgła, na końcu turkusowe światło źródła. Pierwszy odcinek dzieli tło z Tatrami (Tatry tło 6), więc nie ma tu tła 0. Żywiec (tło 5) dostaje nowe tło dalekie, a jego pasy zostają.

Tła dalekie:
```
FAR 1 of 9, "Orawa Stream" (old picture attached): a wide valley with a rushing mountain stream far away, forested hills, distant snowy Tatras behind. Grey-blue haze.
```
(`Wisła tło 1.png`, wzór `Wisła tło 1 - stare.jpg`)
```
FAR 2 of 9, "Orawa Meadows" (old picture attached): wet meadows and a few tiny wooden huts far away, low forested hills. Same sky and haze as FAR 1.
```
(`Wisła tło 2.png`, wzór `Wisła tło 2 - stare.jpg`)
```
FAR 3 of 9, "Under Babia Góra" (old picture attached): dark spruce forest climbing a great mountain, its bald summit in the clouds.
```
(`Wisła tło 3.png`, wzór `Wisła tło 3 - stare.jpg`)
```
FAR 4 of 9, "Diablak" (old picture attached): the stony summit ridge of Babia Góra above a sea of clouds, wind and torn mist.
```
(`Wisła tło 4.png`, wzór `Wisła tło 4 - stare.jpg`)
```
FAR 5 of 9, "Żywiec" (old picture attached): a small old town far away in a river valley: a church tower with a baroque cupola, a castle, roofs, a wooden bridge, hills behind. No lit windows.
```
(`Wisła tło 5.png`, wzór `Wisła tło 5 - stare.jpg`)
```
FAR 6 of 9, "Barania Góra" (old picture attached): a deep wet spruce forest on a mountain slope, thin streams shining between the trees far away.
```
(`Wisła tło 6.png`, wzór `Wisła tło 6 - stare.jpg`)
```
FAR 7 of 9, "White Falls" (old picture attached): several thin waterfalls falling down a mossy rock wall far away among spruces.
```
(`Wisła tło 7.png`, wzór `Wisła tło 7 - stare.jpg`)
```
FAR 8 of 9, "The Spring" (old picture attached): a hollow under huge spruce roots far away, a small spring glowing cold turquoise in the middle, roots like arches around it. This turquoise glow is the only bright spot, small and far.
```
(`Wisła tło 8.png`, wzór `Wisła tło 8 - stare.jpg`)
```
FAR 9 of 9, "Under the Roots" (old picture attached): a vast cavern of tangled tree roots, red eclipse light through a hole high above, still dark water far away reflecting it.
```
(`Wisła tło 9.png`, wzór `Wisła tło 9 - stare.jpg`)

Pasy lasu:
```
MIDDLE, "Springs of the Vistula": wet mossy ground. Groups of spruce trunks, a small wooden shrine with a tin roof on a post, mossy rocks with a thin stream between them, butterbur leaves, a fallen trunk over a brook.
```
(`Wisła 1.png`)
```
NEAR, "Springs of the Vistula": a huge spruce with roots gripping a rock, a moss-covered boulder, a broken stump, wet ferns.
```
(`Wisła 2.png`)

Pasy korzeni (dwa ostatnie odcinki):
```
MIDDLE, "Under the Roots": dark wet earth. Arches and loops of thick old roots coming out of the ground and back in, shallow puddles, stones covered with pale moss.
```
(`Wisła korzenie 1.png`)
```
NEAR, "Under the Roots": a massive twisted root like a bridge, a wet boulder wrapped in roots, hanging root threads. Very dark.
```
(`Wisła korzenie 2.png`)
