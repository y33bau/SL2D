# Gromnica w Godocie (wersja na PC)

Przeniesienie `../gromnica-3d` (przeglądarka, three.js) do **Godota 4.7.2**, Forward+, GDScript. Decyzja autora z 17.12.2026. Zasady pracy z autorem: `../AGENTS.md`. Wersja przeglądarkowa zostaje jako wzór ruchu, walki i mapy, nie usuwaj jej.

- **Godot autora:** `C:\Users\Admin\Godot_4.7.2\Godot_v4.7.2-stable_win64_console.exe` (niżej `godot`). Polecenia uruchamiaj w tym folderze.
- **Po zmianie plików w `modele/`, `obrazy/` lub dodaniu klasy:** `godot --headless --path . --import`
- **Testy:** `godot --headless --path . -- --test` (bot, 20 przejść), `godot --path . --windowed -- --test=klawisze` (prawdziwe zdarzenia klawiszy, myszy i menu), `godot --path . -- --test=pomiar` (czas klatki), `godot --path . -- --zrzuty=FOLDER`. Ostrzeżenie o „leaked ObjectDB” przy wyjściu jest nieszkodliwe (wspólne materiały w `Narz`).
- **Plik dla autora:** `godot --headless --path . --export-release "Windows" dist/Gromnica.exe` (jeden plik, git go nie śledzi).

## Pliki
- `skrypty/gra.gd` pętla, kamera, światło i nastrój (`_swiatlo`), kolizje; `kat.gd` i `wrog.gd` stan, walka i animacja; `szkielet.gd` model ze stawami; `dolina.gd` teren, rośliny, ogniska; `efekty.gd` iskry, dym, smugi, znaki; `hud.gd` paski i menu; `sterowanie.gd` jedyne miejsce z klawiszami; `dzwiek.gd`; `narz.gd` matematyka i materiały. Sceny budujemy w kodzie.
- `shadery/`: `swiat` (drzewa, budowle), `trawa`, `ziemia`, `woda`, `postac`, `plomien`, `znak`, `smuga` i inne. Kolory wierzchołków są w sRGB, shader zamienia je funkcją `lin()`.
- `modele/*.glb`: wszystkie modele z wersji przeglądarkowej, także nieużywane jeszcze (owczarz, wypalony, czuhajster, koliba, mielerz). Tworzy je `narzedzia/eksport_modeli.mjs`. Nazwy węzłów to stawy; siatki `zar_<kolor>_<nazwa>` świecą.
- `obrazy/ziemia*.png` tworzy `narzedzia/ziemia.py`.

## Do wiedzy
- Moc światła z three.js dzielimy przez π; tłumienie i zasięg są takie same. Kolejność kątów: XYZ, łokcie YXZ.
- Krok gry najwyżej 1/60 s, dzielony przy wolnych klatkach; wszystko liczy się od `dt`.
- Kat jest na warstwie 2, żeby nie zasłaniał własnej latarni (`shadow_caster_mask`).
- Szum w shaderach licz z liczb całkowitych (`szum.gdshaderinc`). Wersja z `sin()` dawała kanciaste bloki w ogniu i wodzie.
- Teren liczymy raz na siatce 0,5 m; `brzeg()` i `wysokosc()` czytają z siatki.

## Stan prac

### 2026-12-17 (Claude): pierwszy fragment, wersja 0.1.0
Start, rozstaj i gaj: Kat, kapliczka, potok, jedna watra, Błędnik. Ruch, ciosy, unik, leczenie, mrok i liczby takie same jak w wersji przeglądarkowej. Nowe względem niej: cienie od latarni i watry, poświata, mgła, płomień z shadera, faktura ziemi z nierównościami.
Sprawdzone na gotowym EXE: 13 prób klawiszy, myszy i menu oraz zrzuty. Bot: 20 na 20. Klatka w 2560×1440 na RTX 4070 SUPER: ok. 4–6 ms.
**Niesprawdzone:** dźwięk ze słuchu, słabszy komputer (nie ma jeszcze ustawień jakości obrazu), czy autorowi gra się tak samo dobrze.

**Plan zaakceptowany przez autora:** 1) ten fragment i ocena autora; 2) jeśli dobrze: reszta doliny, owczarz, Wypalony, Czuhajster; 3) parowanie, blok i pad. Propozycja parowania (autor jeszcze nie potwierdził liczb): L albo Q, okno 0,2 s, ogłuszenie 1,5 s, kontra ×3 (boss ×2,5), blok zabiera wytrzymałość; żółty znak = da się sparować, czerwony = uciekaj.
