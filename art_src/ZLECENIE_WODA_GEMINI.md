# Zlecenie dla Gemini: woda (kopia Woda - Gemini/PROMPTY.txt)

Wzory: art_src/efekty/swiatla.jpg, art_src/efekty/dodatki.png, assets/krainy/rozstaje1.webp. Po dostarczeniu: python tools/build_woda.py, potem numery w WATER w game.js.

```
GROMNICA — WODA DLA GEMINI (PIĘĆ PASÓW DO ANIMACJI)

Po co: woda w grze stoi albo drży cienkimi kreskami z kodu. Zamawiamy pięć szerokich, malowanych pasów połysku i mgły. Gra położy je na wodzie i będzie je powoli przesuwać, w dwóch warstwach w przeciwne strony, więc woda zacznie się mienić i płynąć. Pasy trafią do wszystkich wód w grze: staw przy młynie, jezioro w Żupie, topiel w Kniei, Dunajec, Wisła, rzeka Flisaka i fosa zamku.

Jak to działa:
- Wszystkie kroki w JEDNYM nowym czacie Gemini (tworzenie obrazów, Nano Banana), po kolei.
- Każdy krok: skopiuj cały tekst między liniami ===== i wklej do Gemini.
- W kroku 1 dołącz trzy pliki z folderu „wzory do dołączenia”.
- Gotowy obraz pobierz w pełnym rozmiarze i zapisz pod nazwą z linii ZAPISZ JAKO, w folderze „gotowe”.

Sprawdź przed zapisaniem:
- tło jest jednolicie czarne (na czarnym są tylko błyski i mgła, bez samej wody, brzegu i nieba);
- obraz jest szeroki i płaski, błyski leżą poziomo przez CAŁĄ szerokość, od lewej do prawej krawędzi;
- nie ma napisów, ramek, ludzi, łodzi ani budynków.
Jeśli Gemini doda brzeg, niebo albo coś innego, napisz mu:
Only the glints on pure black, no water body, no shore, no sky, spread across the whole width.

KROK 1 — wklej, dołącz trzy wzory, poczekaj na „Ready”
DOŁĄCZ: Styl efektów - WZÓR.jpg  i  Kręgi na wodzie - WZÓR.jpg  i  Staw przy młynie - WZÓR.jpg
========================================
You are a VFX artist for GROMNICA, a dark gothic 2D side-scrolling soulslike set in Polish folk horror, 17th-18th century, under an eclipsed black sun that never sets. Today we paint LIGHT ON WATER: five wide strips that the game lays over its water and slowly scrolls, so ponds shimmer and rivers flow. Keep the painterly style of the attached effect sheets. The attached landscape shows the kind of dark pond these glints will sit on.

STYLE
- Hand-painted 2D game VFX matching a rich digital oil painting world: painterly, visible brushwork, soft natural light, exactly like the attached sheets.
- NOT pixel art, no 3D render look, no photo, no cartoon outlines, no lens flares, no neon.

LAYOUT OF EVERY IMAGE
- Very wide landscape image, 21:9, highest resolution.
- The background is pure flat black #000000. Paint ONLY the light that lies on the water surface (reflections, glints, sheen, foam streaks, mist). Do NOT paint the water body itself, no shore, no sky, no reeds, no objects.
- Pure side view of a flat water surface far away: everything is squashed into thin HORIZONTAL streaks and ellipses, wider than tall.
- The glints fill the WHOLE width evenly, from the left edge to the right edge, with no big empty area and no single focal point, so the strip can repeat side by side.
- Brighter and denser near the middle of the height, fading out softly toward the top and bottom edges.
- No text, no logos, no frames, no watermarks.

Answer "Ready" and wait.
========================================

KROK 2 — STAW POD ZAĆMIENIEM
========================================
Image 1 of 5, POND GLINTS. Calm black pond water under a red eclipse. Many short, thin horizontal streaks of reflected light in ember orange and blood red, with a few pale gold highlights, broken into small pieces like light trembling on still water. Sparse, calm and quiet, not busy.
========================================
ZAPISZ JAKO: Woda 1.png

KROK 3 — SŁONE JEZIORO
========================================
Image 2 of 5, SALT LAKE SHEEN. Still, heavy black water deep in a salt mine. Thin horizontal streaks of cold light in pale blue-silver and salt white, with tiny white salt glints scattered between them, as lantern light trembling on brine. Calm, cold and sad.
========================================
ZAPISZ JAKO: Woda 2.png

KROK 4 — TOPIEL W LESIE
========================================
Image 3 of 5, BOG SHEEN. Stagnant forest bog water at night. Soft, smeared horizontal patches of pale green-grey moonlit sheen, a few tiny round bubbles and floating specks catching the light. Murky, quiet, a little uncanny.
========================================
ZAPISZ JAKO: Woda 3.png

KROK 5 — RZEKA GÓRSKA
========================================
Image 4 of 5, RIVER FLOW. A fast mountain river seen from the side. Long, thin, stretched horizontal streaks of white and pale teal light and foam, all running in the same direction, slightly wavy, like current racing past stones. More movement than the other images, but still elegant.
========================================
ZAPISZ JAKO: Woda 4.png

KROK 6 — MGŁA NAD WODĄ
========================================
Image 5 of 5, MIST ON WATER. A low, thin band of pale grey mist lying just above a water surface, soft and translucent, with gentle wisps curling upward here and there. It stretches across the whole width and fades out softly at the top and bottom.
========================================
ZAPISZ JAKO: Woda 5.png
```
