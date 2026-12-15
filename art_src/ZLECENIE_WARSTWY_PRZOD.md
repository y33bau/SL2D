# Gromnica: warstwa z przodu dla wszystkich krain (ChatGPT)

Każda kraina dostaje jedną warstwę **przed** Katem: ciemne gałęzie, trawy, belki albo kotary blisko kamery. Przesuwają się szybciej niż świat, więc dają głębię, jak w Rozstajach, tylko od przodu.

Na zamówienie są **arkusze elementów**, a nie gotowe paski. Agent sam rozstawia je w grze, tak żeby nigdy nie zasłaniały walki: elementy z góry zajmują najwyżej górne 15% ekranu, z dołu dolne 20%, a środek zostaje wolny.

Prompty są po angielsku, bo generator lepiej ich słucha.

## Jak pracować

1. Otwórz **nowy czat** w ChatGPT.
2. Wklej **Prompt główny**. Poczekaj na odpowiedź „Ready”.
3. Wklej prompt jednej krainy. **Zacznij od Kniei** (najłatwiej ocenić).
4. Pobierz obraz jako **PNG** i zapisz w folderze `art_src/warstwy_przod/` pod nazwą podaną przy krainie.
5. Napisz agentowi, że plik jest. Agent wytnie elementy, podepnie je do gry i pokaże zrzuty. Dopiero po Twojej ocenie robimy następne krainy, w tym samym czacie.

Sprawdź przed zapisaniem:
- tło jest przezroczyste (szachownica w podglądzie);
- górne elementy dotykają **górnej** krawędzi obrazu, a dolne **dolnej**;
- elementy nie stykają się ze sobą;
- nie ma napisów, ludzi ani zwierząt;
- elementy są ciemne i spokojne, bez jaskrawych świateł.

---

## Prompt główny

```
You are a senior environment painter for GROMNICA, a dark gothic 2D side-scrolling soulslike set in Polish folk horror, 17th-18th century, under an eclipsed black sun. I will ask for one FOREGROUND ELEMENT SHEET at a time. Keep the style identical in every image of this chat.

WHAT A FOREGROUND SHEET IS
Objects very close to the camera, in front of the player. In the game they pass in front of the action, so they must stay dark and calm.

STYLE
- High-definition hand-painted 2D game art, rich digital oil painting, visible fine brushwork, realistic materials.
- NOT pixel art, no 3D render look, no photo, no anime, no cartoon outlines.
- The objects are near-silhouettes: very dark (near-black plum, brown and green-black), with only a thin warm rim light from the upper right (red-gold light of the eclipse) and a few muted details.
- Pure side view, camera at ground level.

LAYOUT OF EVERY SHEET
- Landscape 1536x1024, fully transparent background (real alpha, clean edges, no glow or halo, no ground shadow).
- TOP ROW: 3 separate elements hanging down from the very top edge of the image, cut flat by that edge. Each at most 300 px tall.
- BOTTOM ROW: 4 separate elements growing up from the very bottom edge of the image, cut flat by that edge. Each at most 360 px tall.
- The middle band of the image stays empty. Elements never touch or overlap each other, keep at least 60 px of empty space between them.
- Vary the widths: some elements narrow, some wide (up to 500 px).

RULES
- No text, logos, UI, signatures, watermarks, frames or borders.
- No people, no animals, no creatures.
- No bright light sources (no lit candles, no lanterns), they would distract from the fight.

Reply "Ready" and wait.
```

---

## Knieja Zabłąkanych (`knieja.png`)

```
FOREGROUND SHEET: "Forest of the Lost", a dark primeval beech-spruce forest in the Carpathian foothills, moss, mist, red votive ribbons tied to branches.
TOP: 1) a heavy spruce branch with drooping needles, 2) a beech twig with a few dry brown leaves and a faded red ribbon, 3) hanging old-man's-beard lichen and a torn cobweb.
BOTTOM: 1) a large fern, 2) a mossy root arch, 3) a clump of tall wet grass with a bracket fungus on a stump, 4) a low spiky juniper.
```

## Rozstaje Popiołów (`rozstaje.png`)

```
FOREGROUND SHEET: "Crossroads of Ashes", burnt Polish village at the crossroads, ash falling like snow, weeping willows, cemetery.
TOP: 1) long hanging weeping willow switches, 2) a bare black oak twig with ash on it, 3) a broken branch with a frayed red cloth.
BOTTOM: 1) dry thistles and tall grass dusted with ash, 2) the edge of a leaning wooden wayside cross, only its lower half, 3) a burnt wattle fence fragment, 4) a pile of field stones with dead nettles.
```

## Żupa Łez (`zupa.png`)

```
FOREGROUND SHEET: "Salt Mine of Tears", an old royal salt mine, wooden beams, salt crusts, rusty chains, damp darkness.
TOP: 1) a thick wooden ceiling beam with salt crust and dripping salt icicles, 2) a rusty iron chain with a broken hook, 3) a frayed hemp rope with a wooden pulley.
BOTTOM: 1) a cluster of grey-white salt crystals, 2) a wooden mine support post with an angled brace, 3) a broken wooden mine cart wheel leaning on salt rubble, 4) a wooden salt trough with crusted edges.
Salt here is dull grey-white, never shiny or glowing.
```

## Czarne Połoniny (`poloniny.png`)

```
FOREGROUND SHEET: "Black Meadows", October in the Bieszczady mountains, golden mountain grass, rowan trees, wooden Orthodox churches far away, charcoal kilns.
TOP: 1) a rowan branch with orange-red berries and a few leaves, 2) a bare birch twig bending in the wind, 3) a beech branch with copper autumn leaves.
BOTTOM: 1) tall golden meadow grass bent by the wind, 2) a split-rail fence fragment of grey wooden poles, 3) a grey boulder with lichen and dry grass, 4) a heap of charred logs.
```

## Jura, Doliny pod wapieniem (`jura.png`)

```
FOREGROUND SHEET: "Valleys under the Limestone", the Polish Jura with white limestone rocks, castle ruins and a burnt monastery, autumn oak and beech woods.
TOP: 1) an oak branch with brown autumn leaves, 2) hanging ivy from a rock ledge, 3) a broken charred wooden roof beam of the monastery.
BOTTOM: 1) a small white-grey limestone rock with ivy, 2) a broken stone cross on its base, 3) a fragment of a ruined stone wall with a gothic window edge, 4) dry ferns and blackberry thorns.
```

## Pieniny, Przełom Dunajca (`pieniny.png`)

```
FOREGROUND SHEET: "Dunajec Gorge", a river canyon between grey limestone cliffs, dark pines, wooden rafts tied with ropes, mist over water.
TOP: 1) a pine branch with long needles, 2) a dead pine twig with grey lichen, 3) a rope with an old wooden float hanging from above.
BOTTOM: 1) reeds and sedge, 2) wet grey river stones with moss, 3) the end of a wooden log raft with rope bindings and a long oar, 4) a crooked young pine.
```

## Tatry (`tatry.png`)

```
FOREGROUND SHEET: "The Tatras", high granite mountains in early winter, dwarf pine, snow on rocks, wooden shepherd huts far away.
TOP: 1) a spruce branch heavy with snow, 2) a stone pine twig with snow clumps, 3) short icicles hanging from a rock overhang.
BOTTOM: 1) a dwarf mountain pine bush with snow, 2) a granite boulder with a snow cap, 3) dry mountain grass sticking out of snow, 4) a shepherd's wooden fence post with a sheep bell hanging on a strap (the bell is dark and dull).
```

## Źródło Wisły (`zrodlo.png`)

```
FOREGROUND SHEET: "Springs of the Vistula", wet spruce forests of Babia Góra and Barania Góra, waterfalls, roots, moss, a small town of Żywiec far away.
TOP: 1) a spruce branch dripping with water and grey lichen, 2) long hanging roots from an overhang, 3) a mossy branch with drops of water.
BOTTOM: 1) a wet fern, 2) mossy rocks with a thin stream of water running between them, 3) a tangle of exposed roots, 4) butterbur leaves and marsh marigold leaves (no flowers).
```

## Zamek w Łańcucie (`lancut.png`)

```
FOREGROUND SHEET: "Łańcut Castle", a decaying baroque magnates' castle at night, ballroom, gallery, chapel, crypts.
TOP: 1) the edge of a heavy dark red velvet curtain with gold tassels, 2) an unlit crystal chandelier fragment with cobwebs, 3) a torn tapestry corner.
BOTTOM: 1) the carved backrest of a baroque chair, 2) a toppled unlit candelabrum, 3) the base of a marble column with cracks, 4) a pile of fallen sheet music and a broken violin.
```
