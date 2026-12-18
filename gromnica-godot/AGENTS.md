# Gromnica w Godocie (wersja na PC)

Przeniesienie `../gromnica-3d` (przeglądarka, three.js) do **Godota 4.7.2**, Forward+, GDScript. Decyzja autora z 17.12.2026. Zasady pracy z autorem: `../AGENTS.md`. Wersja przeglądarkowa zostaje jako wzór ruchu, walki i mapy, nie usuwaj jej.

- **Godot autora:** `C:\Users\Admin\Godot_4.7.2\Godot_v4.7.2-stable_win64_console.exe` (niżej `godot`). Polecenia uruchamiaj w tym folderze.
- **Po zmianie plików w `modele/`, `obrazy/` lub dodaniu klasy:** `godot --headless --path . --import`
- **Testy:** `godot --headless --path . -- --test` (bot, 20 przejść całej doliny), `godot --headless --path . -- --test=zasady` (brama, świeca, arena, śmierć przy bossie), `-- --test=przyciecia` (bot gra na żywo, wypisuje długie klatki; pierwsze uruchomienie udajesz, przenosząc `%APPDATA%\Godot\app_userdata\Gromnica\shader_cache`), `godot --path . --windowed -- --test=klawisze` (prawdziwe zdarzenia klawiszy, myszy i menu), `godot --path . -- --test=pomiar` (czas klatki), `godot --path . -- --zrzuty=FOLDER`. Ostrzeżenie o „leaked ObjectDB” przy wyjściu jest nieszkodliwe (wspólne materiały w `Narz`).
- **Plik dla autora:** `godot --headless --path . --export-release "Windows" dist/Gromnica.exe` (jeden plik, git go nie śledzi).

## Pliki
- `skrypty/gra.gd` pętla, kamera, światło i nastrój (`_swiatlo`), kolizje; `kat.gd` i `wrog.gd` stan, walka i animacja; `pozy.gd` tabele póz wrogów; `szkielet.gd` model ze stawami; `dolina.gd` teren, rośliny, ogniska; `efekty.gd` iskry, dym, smugi, znaki; `hud.gd` paski i menu; `sterowanie.gd` jedyne miejsce z klawiszami; `dzwiek.gd`; `narz.gd` matematyka i materiały. Sceny budujemy w kodzie.
- `shadery/`: `swiat` (drzewa, budowle), `trawa`, `ziemia`, `woda`, `postac`, `plomien`, `znak`, `smuga` i inne. Kolory wierzchołków są w sRGB, shader zamienia je funkcją `lin()`.
- `modele/*.glb`: wszystkie modele z wersji przeglądarkowej, Tworzy je `narzedzia/eksport_modeli.mjs`. Nazwy węzłów to stawy; siatki `zar_<kolor>_<nazwa>` świecą.
- `obrazy/ziemia*.png` tworzy `narzedzia/ziemia.py`.

## Do wiedzy
- Moc światła z three.js dzielimy przez π; tłumienie i zasięg są takie same. Kolejność kątów: XYZ, łokcie YXZ.
- Krok gry najwyżej 1/60 s, dzielony przy wolnych klatkach; wszystko liczy się od `dt`.
- Kat jest na warstwie 2, żeby nie zasłaniał własnej latarni (`shadow_caster_mask`).
- Szum w shaderach licz z liczb całkowitych (`szum.gdshaderinc`). Wersja z `sin()` dawała kanciaste bloki w ogniu i wodzie.
- Teren liczymy raz na siatce 0,5 m; `brzeg()` i `wysokosc()` czytają z siatki.

- Nowy duży efekt pokaż raz pod ziemią w menu (`gra.gd`, koniec `_ready`), inaczej karta przytnie grę przy pierwszym użyciu.
- Rzeczy na stoku ustawia `_ustaw()` w `dolina.gd`: kamienie leżą zgodnie ze zboczem, drzewa wchodzą w ziemię. Nic nie może wisieć.

## Podział pracy (od 18.12.2026, decyzja autora)
- **ChatGPT wykonuje** zlecenia z `zlecenia/` (G01, G02…) na gałęziach `chatgpt/Gnn` i oddaje raport `zlecenia/RAPORT_Gnn.md`. Prompt startowy: `zlecenia/PROMPT_DLA_CHATGPT.txt`.
- **Claude jest kierownikiem prac i recenzentem:** rozpisuje zlecenia (małe, z liczbami i warunkiem „gotowe, gdy”), sprawdza kod, testy i zrzuty w powiększeniu, poprawia drobiazgi albo odsyła uwagi, scala przyjętą gałąź do `gromnica-3d` i pokazuje wynik autorowi.
- **Autor** ocenia efekt i decyduje o rozgrywce, fabule i wyglądzie.

## Stan prac

### 2026-12-18 (ChatGPT) — G01, Kat na bazie 0.3.1
Gałąź `chatgpt/G01` do recenzji Claude’a. Model ma 38 571 trójkątów. Poprawione ubranie, maska, broda, dłonie, nogi, proporcje głowy i animacja poł oraz ręki. Zasady 18 OK, sterowanie 28 OK na 28 istniejących, bot 19/20 i 20/20. Powrót po śmierci raz zawiódł, powtórka przeszła. Bez testu fizycznego pada i EXE. Szczegóły w [raporcie](zlecenia/RAPORT_G01.md).

### 2026-12-17 (Claude): dopracowany Kat, wersja 0.3.1
Autor: „kontynuuj prace”, więc po tarczy i padzie zaczęliśmy dopracowywać modele, najpierw Kata. Model Kata ma teraz własne źródło w `narzedzia/kat.js` (kopia z `../gromnica-3d/kat.js`, wersji przeglądarkowej nie ruszamy). Zmiany: gładkie cieniowanie (krawędzie ostrzejsze niż 43° zostają, `toCreasedNormals` w eksporcie), rysie futro według wzoru 2D zamiast kolców (szara peleryna otwarta z przodu, futrzane czapy na barkach, ciemne cętki, ciemniejszy postrzępiony brzeg), miękki szary brzeg kaptura, haft kaptura jako ciągła lamówka, ciemniejsza broda, krótszy i węższy dół kożucha (widać buty). Model ma ok. 28 tys. trójkątów (było 12 tys.), czas klatki bez zmian (4,4–6,0 ms w 2560×1440).
Nowy tryb: `godot --path . -- --portret=FOLDER` robi zbliżenia Kata z czterech stron i w kilku ruchach.
Autor: „jest o wiele lepiej, ale dalej wymaga dopracowania”. Dalszy szlif rozpisany w `zlecenia/G01_KAT.md` dla ChatGPT.

### 2026-12-17 (Claude): tarcza i pad, wersja 0.3.0
Autor zgodził się na liczby („Tak, dodaj”). **Tarcza: L albo Q (pad: LB).** Wciśnięta do 0,2 s przed ciosem paruje: brak obrażeń, wróg ogłuszony na 1,5 s, następny cios Kata to kontra ×3 (boss ×2,5). Przytrzymana blokuje: wolny krok, siły nie wracają, cios zabiera 1,25 siły za punkt obrażeń, a gdy sił brak, przechodzi. Tarcza działa tylko od przodu i tylko na ciosy z **żółtym** znakiem (zamachy, pchnięcie, skok Błędnika). **Czerwone** (młoty, susel, taniec, korzenie) trzeba omijać.
Model: tarcza jest osobnym węzłem `tarcza` w `kat.glb` (wycina ją `narzedzia/eksport_modeli.mjs`, `node eksport_modeli.mjs <folder z node_modules> kat`). Z pleców wędruje przed Kata (`_ustaw_tarcze()` w `kat.gd`).
Pad (jak w 2D): gałka/krzyżak ruch, X lub RB cios, B, A lub LT unik, LB tarcza, Y gromnica, Start pauza; w menu A zatwierdza, B wraca. Podpowiedzi i opis sterowania zmieniają nazwy przycisków po ostatnim użytym urządzeniu (Xbox, PlayStation, Nintendo). Odłączony pad pauzuje grę. Unik spod L przeniesiony na K.
Sprawdzone: 18 prób zasad (w tym 10 nowych o tarczy), 29 prób klawiszy, myszy i udawanego pada, bot bez tarczy 20 na 20 dwa razy (0,30 i 0,25 zgonu, wcześniej 0,65–0,95; zasady dla niego się nie zmieniły, więc to raczej rozrzut), zrzuty bloku, parowania i kontry.
**Niesprawdzone:** prawdziwy pad, dźwięki ze słuchu, nowy EXE (zbudowany, ale nie uruchomiony; autor przerwał testy w oknie).

### 2026-12-17 (Claude): cała Dolina Watr, wersja 0.2.0
Autor o pierwszym fragmencie: „jest super, uwielbiam podłoże”, modele dopracujemy później, rób resztę i szlifuj. **Nie zmieniaj faktury ziemi bez jego prośby.**
Dodane: wszystkie polany, trzy watry, ciernie w bramie, świeca na mogile, owczarz, Wypalony, Czuhajster (trzy fazy, pięć ciosów, zapora z korzeni), pasek bossa, zakończenie. Liczby walki takie same jak w `../gromnica-3d`.
Szlif: płonąca brama, chłodne światło nad areną, miękki znak ciosu, zaokrąglone grzbiety, kamienie osadzone w stoku, potok bez „słojów”, kurz spod nóg, menu z Katem po prawej, komunikaty na dole ekranu, pełne cyfry, kamera w walce z bossem trochę wyżej.
Sprawdzone: bot 20 na 20, w dwóch seriach średnio 0,65 i 0,95 zgonu (w przeglądarce ten sam bot: 20 na 20, 0,65), 8 prób zasad, 15 prób klawiszy i menu, klatka 4–6 ms w 2560×1440 na RTX 4070 SUPER, wczytanie ok. 2,5 s.
**Niesprawdzone:** dźwięk ze słuchu, słabszy komputer, pad (jeszcze nie ma obsługi).
**Dalej:** parowanie, blok i pad (propozycja liczb niżej czeka na zgodę autora), potem modele.

### 2026-12-17 (Claude): pierwszy fragment, wersja 0.1.0
Start, rozstaj i gaj: Kat, kapliczka, potok, jedna watra, Błędnik. Ruch, ciosy, unik, leczenie, mrok i liczby takie same jak w wersji przeglądarkowej. Nowe względem niej: cienie od latarni i watry, poświata, mgła, płomień z shadera, faktura ziemi z nierównościami.
Sprawdzone na gotowym EXE: 13 prób klawiszy, myszy i menu oraz zrzuty. Bot: 20 na 20. Klatka w 2560×1440 na RTX 4070 SUPER: ok. 4–6 ms.
**Niesprawdzone:** dźwięk ze słuchu, słabszy komputer (nie ma jeszcze ustawień jakości obrazu), czy autorowi gra się tak samo dobrze.

**Plan zaakceptowany przez autora:** 1) ten fragment i ocena autora; 2) jeśli dobrze: reszta doliny, owczarz, Wypalony, Czuhajster; 3) parowanie, blok i pad. Parowanie (autor potwierdził liczby, zrobione w 0.3.0): L albo Q, okno 0,2 s, ogłuszenie 1,5 s, kontra ×3 (boss ×2,5), blok zabiera wytrzymałość; żółty znak = da się sparować, czerwony = uciekaj.
