# Instrukcja projektu: Gromnica (SL2D)

Jeśli przejmujesz pracę, przeczytaj najpierw `PRZEKAZANIE.md`.

Ten plik czyta każdy agent (Claude, ChatGPT/Codex i inni) przed rozpoczęciem pracy. Trzymaj go aktualnym: po każdym większym kroku popraw sekcję **Stan prac**.

## O grze

**Gromnica** to soulslike 2D w klimacie polskiego folk-horroru. Jest to platformówka z walką widziana z boku, w duchu gier typu Blasphemous, ale z własnym światem i nazwami.

- **Świat:** wieś z XVII–XVIII wieku pod zaćmionym, czarnym słońcem, które nie zachodzi. Są tu drewniane kościoły z cebulastymi wieżami, przydrożne kapliczki ze świecami, krzyże, cmentarze, bagna i spalone chaty. Z nieba sypie popiół.
- **Bohater:** Hadræn, rycerz w ciemnej zbroi z długim czerwonym płaszczem i dwuręcznym mieczem. Odbywa pokutę.
- **Kapliczki** to punkty zapisu. Modlitwa przy kapliczce leczy, odnawia gromnice i wskrzesza wrogów. Przy kapliczce można też ulepszać postać.
- **Gromnice** to świece, które leczą. Liczba ładunków jest ograniczona.
- **Popiół** to waluta, zbierana z pokonanych wrogów. Po śmierci zostaje on w **cieniu** (shade) na miejscu śmierci. Trzeba do niego wrócić i go odzyskać.
- **Walka:** combo z 3 ciosów, atak w powietrzu, unik z nietykalnością i parowanie z kontrą.
- **Wrogowie:** utopce wynurzające się z ziemi, biesy (rogate diabły leśne z ciężkim atakiem) i błędne ogniki (latające, strzelają).
- **Boss:** Strzyga, „Ta o dwóch duszach”. Ma dwie fazy, w drugiej zmienia postać.
- **Zakończenie:** bicie w dzwon nad Uroczyskiem Strzygi.
- **Pierwsza kraina:** Rozstaje Popiołów, a na końcu Uroczysko Strzygi.

Ton gry jest smutny i ponury, ale piękny: żałoba, pokuta, święte świece, dzwony, rozpad. Bez gore dla samego gore.

## Gdzie co jest

| Co | Gdzie |
| --- | --- |
| Repo gry | https://github.com/y33bau/SL2D, gałąź `main` |
| Folder lokalny autora (Windows) | `C:\Users\Admin\Desktop\A D R I A N\projekt 2D` |
| Źródło sprite'ów i dźwięków (tylko do odczytu) | https://github.com/y33bau/wyprawa, folder `gra/assets` (gra NightBrand) |
| Zlecenie grafik HD dla ChatGPT (aktualne) | `art_src/ZLECENIE_HD.md` |
| Stare zlecenie, pikselowe | `art_src/ZLECENIE.md` |
| Surowe grafiki od autora | `art_src/` (np. `art_src/tlo1/`) |
| Opis sterowania i mechanik | `README.md` |

Repo **wyprawa** to osobny projekt (NightBrand). Nie zmieniaj go. Bierzemy z niego tylko gotowe arkusze postaci i dźwięki. Jego własne zasady (np. „nie dodawaj dotyku”) **nie dotyczą** Gromnicy.

## Start pracy: zawsze w tej kolejności

1. **Podepnij repo SL2D.** W sesji w chmurze: dodaj repo `y33bau/SL2D`. Jeśli potrzebne są nowe sprite'y lub dźwięki, dodaj też `y33bau/wyprawa`.
2. **Podepnij folder lokalny** `C:\Users\Admin\Desktop\A D R I A N\projekt 2D`:
   - na komputerze: otwórz sesję Claude Code (Claude Desktop) w tym folderze;
   - z chmury: poproś o dostęp do folderu przez Remote Control. Autor musi go najpierw dodać w Claude Desktop: Ustawienia → Claude Code → Remote Control.

   Jeśli folder jest pusty, sklonuj do niego repo: `git clone https://github.com/y33bau/SL2D .`
3. **Pobierz zmiany:** `git pull` na `main`. Mogli tu pracować inni agenci.
4. **Przeczytaj** ten plik, `README.md`, a przy pracy nad grafiką także `art_src/ZLECENIE.md`.
5. **Sprawdź Stan prac** poniżej i zapytaj autora, od czego zaczynamy, jeśli nie powiedział tego wprost.

## Zasady współpracy

- **Odpowiadaj po polsku**, krótko, wynik na początku. Gdy jest wybór, daj jedną polecaną opcję.
- **Autor jest początkujący w IT.** Instrukcje pisz krok po kroku, bez żargonu. Podawaj, gdzie kliknąć i co wpisać.
- **Działamy powoli, krok po kroku.** Jeden element naraz, dopracowany. Po każdym kroku pokaż wynik (zrzut ekranu albo link do gry) i poczekaj na opinię autora, zanim zaczniesz następny.
- **Nie dodawaj rzeczy, o które nikt nie prosił.** Pomysły zapisz w Stanie prac jako propozycje.
- **Kilku agentów pracuje na tym samym repo.** Zawsze najpierw `git pull`. Rób małe commity z opisem po polsku. Przed wysłaniem zmian (`git push`) pobierz zmiany jeszcze raz. Większe prace rób na osobnej gałęzi i scalaj z `main` dopiero po teście.
- **Testuj przed commitem:** gra musi się uruchomić bez błędów w konsoli, na klawiaturze i na dotyku (telefon w poziomie).
- **Nie psuj sterowania dotykiem.** Autor testuje grę na telefonie.

## Technika (skrót)

- Czysty JavaScript i Canvas, bez bibliotek i bez budowania. Pliki: `index.html` i `game.js`. Uruchomienie: otwórz `index.html` albo wpisz `python3 -m http.server` i wejdź na `localhost:8000`. Dźwięki z plików działają w pełni tylko przez serwer.
- **Świat:** ekran logiczny 480×270, kafelki 16 px, poziom ma 220 kafelków szerokości. Stały krok gry 1/60 s. Obraz jest skalowany w górę bez rozmywania.
- **Tło:** `assets/tlo1_*.png`, budowane z `art_src/tlo1/` komendą `python tools/build_backgrounds.py`. Rysuje je `drawBackground`. Wersja z kodu (`buildSky`, `layers`) to zapas, gdy obraz się nie wczyta.
- **Bohater:** `assets/hd/kat_rys.webp` z opisem w `assets/hd/kat_rys.js` i `assets/hd/kat_bieg.js`. Źródła i odbudowa w `art_src/hd/bohater/rys/v7/`. Skrypty `tools/build_hero.py` i `tools/build_hero_hd.py` tworzą dawne wersje, których gra nie używa.
- **Interfejs:** `assets/ui.png`, komenda `python tools/build_ui.py <folder assets z NightBrand>`. Czcionki i ich licencja są w `assets/fonts/`.
- **Sprite'y:** atlas `assets/sprites.webp` i `assets/sprites.js` budowane z arkuszy NightBrand. Komenda: `python3 tools/build_sprites.py /ścieżka/do/wyprawa`.
- **Dźwięki:** `assets/audio/`, efekty z NightBrand przez `python3 tools/copy_audio.py /ścieżka/do/wyprawa`. Muzyka autora to `music_*.mp3`, pętle wycina `tools/petle.py`.
- **Zapis gry:** w pamięci przeglądarki (localStorage) pod kluczem `gromnica_save_v1`. Ustawienia dźwięku: `gromnica_ustawienia_v1`.
- **Do testów:** w konsoli przeglądarki jest `window.gromnica` (gracz, wrogowie, boss, `step()`, `teleport(x, y)`, `audio()`).
- **Sterowanie dotykiem:** pływająca gałka na lewej połowie ekranu i przyciski po prawej. Działa przez to samo wejście co klawiatura.

## Grafiki z ChatGPT

Autor generuje grafiki w ChatGPT według `art_src/ZLECENIE.md`. Najpierw wkleja prompt główny z rolą grafika, potem prompty pakietów. Gotowe PNG wrzuca do `art_src/<pakiet>/`.

Zadanie agenta:
1. przyciąć obrazy;
2. usunąć tło (przezroczystość albo kolor #FF00FF);
3. dopasować wielkość piksela do gry, z rycerzem około 40 px wzrostu;
4. dopasować krawędzie warstw tła, żeby się zapętlały;
5. zapisać wynik w `assets/`;
6. podpiąć grafikę w `game.js`;
7. pokazać zrzuty autorowi.

Surowe pliki zostają w `art_src/`.

## Stan prac

2026-12-15 — Claude, na uwagę autora o niskiej jakości powiększonych bossów. tools/pakuj_moby.py nie zmniejsza już arkuszy bossów (FULL: strzyga, wdowa, leszy, pani, kantor, flisak, gazda, matka). Strzyga miała w atlasie 2,4 piksela na jednostkę wzrostu, Kat ma 5,1, a teraz Strzyga ma 4,5. Cztery atlasy ważą razem 2,7 MB. Zwykli wrogowie zostają przy 280 px (3,5–4,5 piksela na jednostkę). Zrzut 1920×1080 przed i po bez błędów konsoli.

2026-12-15 — Claude. Strzyga z arkuszy Gemini (Bossy Gemini/nowe, 64 klatki) ma nową walkę. Atlasy assets/moby/strzyga_1a..2b z python tools/build_moby.py i tools/pakuj_moby.py (pakuj_moby zapisuje teraz scale, żeby arkusze jednego bossa miały wspólną skalę). W game.js SOUL_MOVES, soulPick(), ghostStep(), updateBoss() oraz rysowanie soulCel(), paintSoul(), drawStrzyga(). Faza I: trzy cięcia pazurami do parowania, szarża, wzlot i spadek z cieniem na ziemi, krzyk odpychający przez gardę, chwyt rzucający Katem, promienie. Faza II: seria pazurów, skok przez arenę, wyskok poza ekran i spadek na cień (wtedy nietykalna), ślizg, wir włosów, krzyk przywołujący pierwszą duszę, która przez 12 s krąży po arenie i woła promienie. Stare klatki dwie_dusze zostają jako zapas. Przeglądarka bez okna 960×540, każdy z 12 ruchów wymuszony obok Kata, bez błędów konsoli. Na prośbę autora bez walki samoczynnej, układu telefonu i oceny trudności. Z innych bossów przetrwały arkusze Leszego i Pani Połonin (Bossy Gemini/gromnica_bossy), Matki tylko faza II, Wdowy tylko 2b.

2026-12-15 — Claude, na uwagę autora o „generycznym” promieniu ognia w Żupie. Słup Warzelnika rysuje teraz malowany żar z arkusza Kantora (vfx('kantor',1)), gradient został tylko jako ostrzeżenie. Spis pozostałych efektów rysowanych w kodzie i zlecenie trzech arkuszy (zapowiedzi, światło, materia) jest w art_src/ZLECENIE_EFEKTY_WROGOW_GEMINI.md, kopia w folderze autora Efekty Wrogów - Gemini. Odbicie Kata rysuje pod malowanym rozpryskiem także stary rozprysk z kodu (highFX, gałąź SOURCE), do usunięcia przy podpinaniu. Przeglądarka bez okna 960×540, Warzelnik obok Kata w Żupie, bez błędów konsoli.

2026-12-15 — Claude, na życzenie autora (bossowie mają się wyróżniać ruchem i atakami). Zlecenie art_src/ZLECENIE_BOSSY_GEMINI.md (kopia w folderze autora Bossy Gemini ze styl.png i starymi arkuszami w stare/) daje każdemu z ośmiu bossów 64 klatki: po dwa arkusze 4×4 na fazę, każdy rząd to jedna akcja. Klatki 1–4 to chód, 5–16 trzy ataki, 17–28 czwarty atak, ruch specjalny i zmiana miejsca, 29 trafienie, 30 ogłuszenie, 31–32 przemiana (faza I) albo śmierć (faza II). W opisie każdego bossa jest plan walki, który trzeba napisać od nowa w game.js, gdy przyjdą arkusze. Odbicie Kata nie ma arkuszy, bo korzysta z klatek Kata. Kod gry bez zmian.

2026-12-15 — Claude. Cały Kat (160 klatek) jest przemalowany w Gemini według dawnych arkuszy póz, a 11 nowych wrogów z Nano Banana weszło do sześciu krain. Rozstaje mają Południcę i Pokutnika, Żupa Skarbnika i Solny Posąg, Knieja Wilkołaka, Połoniny Dziada i Owczarza, Tatry Płanetnika, Skalnika i Juhasa, a Źródło Wodnika i Juhasa. Każdy ma trzy własne ruchy opisane w GEM_MOVES w game.js. Rodzaje ruchów to cios z przodu, szarża, krąg wokół siebie, pocisk, skok, kolce solne, zejście pod ziemię i wynurzenie obok Kata (wtedy nietykalny), wściekłość i pokuta (połowa obrażeń przez 6 s). Siłę i zdrowie skaluje GEM_TIER, od 0,85 w Rozstajach do 1,1 w Źródle. Zastąpili część dawnych wrogów na tych samych polach i w falach zgromadzeń. Tablice zapowiadające dawnych wrogów (Żupnik na 225) zostały przy swoich wrogach. Licho z Kniei jeszcze nie przyszło. kat_gemini.py odcina oderwane okruchy (kawałki toporów z sąsiednich pól arkusza). Przeglądarka bez okna 960×540 i emulacja dotyku 844×390. Każdy nowy wróg obok Kata w swojej krainie, wszystkie ruchy i śmierć, zgromadzenie w Tatrach, przebieg szlaków sześciu krain, ruchy Kata (trzy ciosy, mocny cios, unik, garda, leczenie, skok, cios w locie, trafienie, śmierć), bez błędów konsoli. Bez oceny balansu, fizycznego telefonu i pada.

2026-12-15 — Claude, na prośbę autora (wrogowie z Nano Banana wyglądali lepiej niż Kat). Bieg Kata (klatki 16–31) jest przemalowany w Gemini: ciemniejszy, z gęstszą fakturą, w tych samych pozach co dawny arkusz s1. Gemini słabo wymyśla ruch, ale wiernie przemalowuje gotowe pozy, więc kolejne arkusze robimy tak samo (art_src/hd/bohater/ZLECENIE_KAT_GEMINI.md, wzory póz s0–s9 w folderze autora Kat Gemini). Arkusz tnie python tools/build_moby.py, wpis w art_src/hd/bohater/gemini/arkusze.json mówi, od której klatki wchodzi, a python tools/kat_gemini.py składa assets/hd/kat_rys.* z dawnego atlasu (gemini/stary_atlas.*) i nowych klatek. Skala i wysokość każdej klatki wynikają ze starej pozy, położenie w poziomie z osi bioder, średnio tam, gdzie stały stare. Nie uruchamiaj już pakuj.cjs i popraw.py na assets/hd, bo nadpiszą nowe klatki. Kod gry bez zmian. Przeglądarka bez okna 960×540 i emulacja dotyku 844×390, postój, bieg, skok z biegu, nawrót i hamowanie, bez błędów konsoli. Bez fizycznego telefonu.

2026-12-15 — Claude, audyt dźwięku na zgłoszenie autora o rozjeździe. Głośność plików zgadza się z SAMPLE_DB, utwory różnią się najwyżej o 2,5 dB. Rozjazd był w czasie. Świsty zamachu Kata grały od początku pliku, a najgłośniejszy moment miały 0,17–0,29 s później, już po cięciu. sfx.swing(combo, lead) zaczyna teraz plik tak, by szczyt (SWING_PEAK, zmierzony) wypadł w środku cięcia, a mocny cios wypada przy uderzeniu w ziemię. play() pomija ciszę na początku plików z SAMPLE_ONSET (śmierć wroga, wstrząs, ryki, warczenie, leczenie). Nowy plik dźwięku zmierz w przeglądarce (moment szczytu i początek powyżej 18% szczytu) i dopisz go do obu tabel. Długości pętli w MUSIC są liczone co do próbki, bo zaokrąglenie do milisekundy dawało pyknięcie na łączeniu, najmocniej w świcie. Świst wrogów nadchodzi 0,05 zamiast 0,09 s po rozpoczęciu ciosu. Przeglądarka bez okna: pomiar wszystkich plików, łączenia sześciu pętli, czas świstu i cięcia w grze (szczyt w środku cięcia, mocny cios w chwili uderzenia), bez błędów konsoli. Bez odsłuchu.

2026-12-15 — Claude, na życzenie autora. Czterech nowych wrogów z Nano Banana po 16 klatek: w Jurze Krukarz (dziobnięcie, skok, kruk jako pocisk do sparowania) i Halabardnik (cios z góry, pchnięcie, zamach dołem do przeskoczenia), w Pieninach Rusałka (bicz z włosów, chwyt, krzyk wokół siebie) i Zbójnik (dwa cięcia, skok z uderzeniem w ziemię). Zastępują niawkę i wypalonego w roster obu krain i wchodzą do fal zgromadzeń. Kod w gemWalker(), gemFrame(), drawGem() (GEM_TYPES), śmierć jako ostatnia klatka w drawCorpse. Arkusze w art_src/moby, cięcie przez python tools/build_moby.py <arkusz> <nazwa> [--osobno 14] (purpura albo prawdziwa przezroczystość), atlasy przez python tools/pakuj_moby.py do assets/moby. Nowi wrogowie: klatki 1–2 spoczynek, 3–6 chód, 7–9, 10–12 i 13–14 trzy ruchy, 15 trafienie, 16 śmierć. Test: window.gromnica.spawn(typ, pole) i row(pole). Przeglądarka bez okna 960×540 i emulacja dotyku 844×390, każdy wróg obok Kata, wszystkie 11 ruchów i śmierć, przebieg obu szlaków co 12 pól, bez błędów konsoli. Bez oceny balansu, fizycznego telefonu i pada.

2026-12-15 — Claude. W Źródle Wisły pasy doliny pokazują miasteczko Żywiec zamiast lasu na odcinku od Mostu na Sole (pole 520) do Baraniej Góry (637), z obrazów autora z Nano Banana („Żywiec new 1/2.png” w Tła Gemini, w skrypcie kraina zywiec). drawValley() składa każdy pas z dwóch obrazów, każdy na swojej wysokości gruntu, a na granicy odcinka przenika je przez 40 jednostek pasa (VALLEY_TOWN, band.span). Przeglądarka bez okna 960×540 i emulacja dotyku 844×390, 11 miejsc od 500 do 660, bez błędów konsoli, bez fizycznego telefonu.

2026-12-15 — Claude. Urny, świece, dzwonki skrótów i watra na deskach i kłodach już nie wiszą nad drewnem. Kolizja była dobra, ale deski są malowane z boku, a kłody w Kniei mają wierzch kilka jednostek niżej niż linia chodzenia. Nowe przedmioty stawiane na desce (T=2) ustawiaj przez seat(x,y): w Kniei +5 (barcie +3), w Żupie +1, gdzie indziej +2,5. Narzędzia testowe mają tile(x,y), urns i paths. Zbliżenia każdej urny w sześciu krainach w przeglądarce bez okna, bez błędów konsoli, bez fizycznego telefonu.

2026-12-15 — Claude. Dolina w dwóch pasach za Katem w siedmiu krainach (Knieja, Żupa, Połoniny, Jura, Pieniny, Tatry, Źródło), z obrazów autora z Nano Banana. Obraz „1” to pas środkowy, „2” bliski. python tools/build_warstwy_tla.py <folder z obrazami> pakuje je do assets/warstwy_tla/ (przyciemnienie, kolor mgiełki, wysokość gruntu w warstwy.js), drawValley() w game.js rysuje je zaraz po panoramie krainy, odbite co drugi raz, bez szwu. Na prośbę autora panoramy nie pływają już w pionie: stoją na wysokości wyznaczonej przez restCam() z gruntu pod danym obrazem, łączniki tak samo. Usunięto ozdoby, które gryzły się z pasami: drzewa, brzozy i pniaki w Kniei, chaty, świerki, skały i krzyże wzdłuż drogi w Tatrach, mielerze, stosy drewna, krzyże, kamienie i płoty w Połoninach, stemple w Żupie. Zostały dąb Macieja, kapliczki, urny, świece, kładki, Ostap, dzwonki skrótów, pieczęć, chata Macieja i trawa. Przeglądarka bez okna 960×540 i emulacja dotyku 844×390, 45 miejsc w siedmiu krainach, bez błędów konsoli. Bez fizycznego telefonu i pada. Do oceny: w Żywcu (rynek) las z pasów nie pasuje do miasta.

2026-12-15 — Autor wygenerował w Nano Banana pasy Kniei: art_src/warstwy_tla/knieja_srodek.png i knieja_blisko.png. Jeszcze nie są w grze. Pełny opis teł i plan w PRZEKAZANIE.md, w sekcji z 15.12.2026.

2026-12-15 — Claude. Warstwa z przodu (gałęzie u góry, trawy na dole) była w grze, ale autor ją odrzucił, bo chodziło mu o dolinę w pasach za Katem jak w Rozstajach. Kod i assets/warstwy usunięto. Arkusze autora zostają w art_src/warstwy_przod/, a skrypt tools/build_warstwy.py umie je pociąć. Zlecenie dwóch pasów za Katem dla siedmiu krain jest w art_src/ZLECENIE_WARSTWY_TLA.md, zrzuty wzorcowe w art_src/warstwy_tla/wzory/.

2026-12-15 — Claude, efekty z Gemini u wszystkich bossów. Arkusze autora z folderu „Efekty Bossów - Gemini” są w art_src/efekty/*.jpg (2.jpeg i 3.jpeg to ten sam arkusz Leszego). python tools/build_efekty.py [nazwy] tnie je do assets/efekty/*.webp. Arkusze z różowym tłem (wdowa, poloniny, flisak, otoczenie) dostają przezroczystość, czarne rysują się jak światło. Prostokąty idą do FX_RECTS w game.js, rysuje vfx(arkusz, numer, x, y, szerokość, kierunek, siła, odsłonięcie), a arkusz wczytuje się przy pierwszym użyciu. Wdowa ma fale, słupy i kryształy soli oraz bryzgi cięcia, Leszy fale dzwonu, uderzenie ramienia, liście przemiany i drzazgi korzeni. Pani Połonin ma smugę kosy, wicher szarży, wybuchy traw i trąbę powietrzną przemiany. Gazda ma pioruny, falę uderzenia, łuk ciupagi i śnieżny wiatr szarży, a Odbicie turkusowe cięcie, kręgi i wybuchy wody. Kantor ma falę popiołu, ognistą stułę, słupy popiołu chóru i płonące kartki. Flisak ma bryzgi, nurt i zamach wody, Matka smugę kostura, chmurę burzy, pioruny i ścianę deszczu. Gdy pliku brakuje, zostają dawne efekty. Bez zmian obrażeń i czasów. otoczenie i swiatla są pocięte, ale jeszcze niepodpięte. Przeglądarka bez okna 960×540, obie fazy dziewięciu bossów na zrzutach, bez błędów konsoli, wszystkie strony HTML startują. Bez układu telefonu po tej zmianie, walk automatu, fizycznego telefonu i pada. Autor sprawdza sam.

2026-12-15 — Claude, pierwsza próba efektów z Gemini według art_src/ZLECENIE_EFEKTY_GEMINI.md. Arkusz Strzygi (art_src/efekty/strzyga.webp, czarne tło) tnie python tools/build_efekty.py strzyga do atlasu assets/efekty/strzyga.webp (58 kB). Skrypt wypisuje prostokąty do FX_RECTS w game.js. lightFx() rysuje efekt jak światło ('lighter'), z odbiciem dla kierunku i odsłanianiem od tyłu. Strzyga ma czerwone pazury przy cięciu, smugę mgły i piór za szarżą, krąg krzyku przy przemianie i wezwaniu promieni, a jej promienie są karmazynowe zamiast turkusowych (hazards z soul). Bez zmian obrażeń i czasów. Gdy brakuje pliku, zostają dawne smugi. Przeglądarka bez okna 960×540 i emulacja dotyku 844×390, obie fazy w obu kierunkach, wszystkie strony bez błędów, automat dwa razy wygrał ze Strzygą. Bez fizycznego telefonu.

2026-12-15 — Claude, przegląd wszystkich krain po uwagach autora. Zrzuty co 26 pól na każdym poziomie gruntu w ośmiu krainach (w Źródle także za areną Matki) oraz w jedenastu komnatach zamku. Ostap stoi na polu 172,1, przed stopniem, a jego stos drewna przesunął się na 168. Pięć wywiewów w Żupie wisiało nad kładkami, teraz schodzi z nich rdzawa rura do skały (ventPipe(), rysowana za postaciami). flatX() przesuwa rzecz najwyżej o 4 pola na równy grunt, a gdy trzeba, także z dala od kładki nad nią. Korzystają z niego przedmioty na Połoninach (krzyż z ręcznikiem na 540 wisiał nad krawędzią) oraz krzyże i skały z obrazu hale w Tatrach (krzyże na 221, 595 i 707 przecinała kładka). Śnieg w Tatrach i Źródle padał w pionowych rzędach kresek, bo co siódmy płatek trafiał w tę samą kolumnę, teraz płatki rozkłada złoty podział. Bez zmian: kamienna ściana z tekstury skala (ta sama co w Rozstajach), chata na 712 dotykająca kładek, twarde przejście ziemi w posadzkę przed Kantorem. Przeglądarka bez okna 960×540 i emulacja dotyku 844×390, wszystkie strony HTML bez błędów, automat wygrał z dziewięcioma bossami. Bez fizycznego telefonu i pada.

2026-12-15 — Claude, po uwagach autora. Drzewa: w Rozstajach bigDecor() stawia drzewo, kamień i płot tylko tam, gdzie cała podstawa (FEET, rooted()) stoi na jednym poziomie twardego gruntu, poza sitowiem. Z 11 drzew ubyło jedno, przesunęły się kamienie i krzyże. W Kniei pnie przy stopniu schodzą do niższego gruntu. Wrogowie: keepOut() w updateEnemies() sprawia, że wróg, który nie może dojść do Kata (stopień wyższy o 24 i więcej albo przepaść), zatrzymuje się poza zasięgiem topora. Szarża też hamuje przed krawędzią. Pomiar dla wszystkich typów w ośmiu krainach: najbliżej 63–97 jednostek, wcześniej 7–17. Blokady zgromadzeń stawia sealSpot(), cała podstawa na jednym stopniu, przesunięcie najwyżej o 40. Wcześniej wystawało 15 z 50 blokad. W Żupie cios ma barwy soli i stali (CUT), solna skorupa jest malowana miękko, a kamienie podłoża są mniejsze (skala 0,125). Przeglądarka bez okna 960×540 i 844×390, wszystkie strony HTML bez błędów, automat wygrał z dziewięcioma bossami. Bez fizycznego telefonu i pada.

2026-12-15 — Claude, na życzenie autora (walka ma być bardziej epicka). Obiekt fx w game.js: punch() przesuwa obraz w kierunku ciosu i przybliża go wokół miejsca trafienia, slowMo() zwalnia czas (krok ma mniejsze dt, obraz dalej 60 razy na sekundę), ring() rysuje falę, dust() kurz, finalBlow() ostatni cios na bossie. Spowolnienie przy parowaniu (0,4 s), kontrze, uniku w ostatniej chwili (raz na unik, p.closeCall) i końcu bossa (1,4 s). Powidoki Kata przy uniku i doskoku (fx.ghosts), smugi za szarżującymi wrogami, kurz przy lądowaniu każdego ciała w physics(), fala przy mocnym ciosie w ziemię. Głębsze dźwięki trafień, dzwonienie stali przy parowaniu, sfx.near i sfx.doom. Błysk i drżenie gasną w prawdziwym czasie (fx.k). Bez zmian obrażeń i czasów walki, czerwonego podświetlenia nie ruszano. Przeglądarka bez okna 960×540 i 844×390, automat wygrał walki z dziewięcioma bossami bez błędów konsoli, nagrania walki ze Strzygą i Kantorem, wszystkie strony HTML. Bez fizycznego telefonu, pada i odsłuchu.

2026-12-15 — Claude. Szybszy start na telefonie. Najpierw ściągają się obrazy menu (czuwanie, tytul, okucia, świt), a reszta czeka w kolejce (waiting, early(), letGo() przy loading w game.js). Obrazy tworzone przez new Image() w game.js czekają same, obrazy menu oznaczaj early(). tools/build_lekkie.py zapisuje teraz .webp w jakości 92 z niezmienioną przezroczystością (przerywa poniżej 34 dB), assets/sprites.webp przepisano tak samo. 17 plików waży 10,1 zamiast 24,0 MB. Pomiar w przeglądarce bez okna w układzie telefonu: przy 12 Mb/s menu po 2,2 zamiast 13,4 s, kraina po Enter po 8,8 s, przy 4 Mb/s menu po 5,8 zamiast 38 s. Zbliżenia obrazów i zrzuty trzech krain obok starej wersji bez widocznej różnicy, wszystkie strony HTML, próby i Łańcut startują bez błędów konsoli i brakujących plików. Bez fizycznego telefonu.

2026-12-15 — Na wybór autora teksty gry (BODY) piszą się Texturiną (assets/fonts/texturina.ttf, OFL), tytuły dalej Grenze Gotisch. Texturina jest średnio o 10% szersza. Przeglądarka bez okna 960×540 i emulacja dotyku 844×390, około 40 ekranów (menu, kapliczka, relikwie, Droga Pokuty, pauza, śmierć, rozmowy, wspomnienia, Nawia, napisy) obok starej wersji, nic nie wychodzi poza ramki ani ekran, bez błędów konsoli. Pliki Grenze i Jacquard 24 w assets/fonts nie są już używane, czekają na decyzję autora przy przeglądzie zbędnych plików.

2026-12-15 — Claude po nagraniu autora z padem. Półki zdawały się podskakiwać, bo kamera szła za każdym skokiem (około 48 jednostek), a malowane tło stało na ekranie. Kamera pilnuje teraz ziemi pod stopami (game.footing, trackFooting()). Skok nie rusza obrazu, pojedyncza półka nad twardym gruntem też nie, widok jedzie dopiero przy prawdziwej wspinaczce, przy spadku i gdy głowa zbliża się do górnej krawędzi (HEADROOM). Ruch jest sprężysty, bez przestrzału. W fosie i na chórze w Łańcucie tło wisi w świecie od TALL_TOP. Nowe komnaty do wspinaczki rób tak samo. Przeglądarka bez okna 960×540 i emulacja dotyku 844×390. Skok w ośmiu krainach, w zgromadzeniach, u dziewięciu bossów i w zamku bez ruchu obrazu. Przebieg wszystkich szlaków skryptem, obraz pokonuje w pionie 4–6 razy krótszą drogę, głowa nie wychodzi poza ekran, bez błędów konsoli. Bez fizycznego telefonu i pada. Napisy z walki (floaters) rysują się pod podpowiedziami i znakami, bo w galerii „+65 popiołu” zasłaniało „Odczytaj podpis”.

2026-12-14 — Muzyka i efekty, Claude, na życzenie autora. Sześć utworów autora z Suno zastąpiło trzy z NightBrand (5,9 zamiast 9,9 MB). Pliki music_piesn, droga, gory, zamek, walka i swit, wybór w chooseMusic(), długości pętli w MUSIC, wycinanie przez tools/petle.py. Melodia Kantora przerobiona z art_src/muzyka/motyw.py gra jako droga. Świt zaczyna się w finale od 35,4 s i zostaje w menu po ukończeniu gry. Muzyka gra z pamięci (startTrack()), bez przerwy na pętli, i milknie, gdy karta jest schowana lub telefon zablokowany. cloth1 i cloth2 były uszkodzone (samo pstryknięcie), więc skok, unik, garda i zamachy wrogów mają nowe brzmienie z kroku, zbroi i świstu whoosh(). Nagranie dźwięku gry w przeglądarce bez okna: wszystkie krainy, walka, pauza, zamek, wyciszenie, Nawia 3, 7 i 9, finał do menu i otwarcie z pliku, bez błędów konsoli. Oceniono pomiarem, bez odsłuchu, fizycznego telefonu i pada. Autor ma płatny plan Suno.

2026-12-14 — Claude. Ekran „Zapalam gromnicę…” na starcie krainy oraz przy wejściu do komnat zamku, na areny i do Nawii (awaitArt(), artMissing(), drawLoading()). Każdy obraz z new Image() w game.js i każdy przez painting() jest liczony sam. Po 25 s wystarczą Kat i podłoże. Na prośbę autora leczenie pamięta naciśnięcie przez 0,25 s (healBuf), tak jak inne ruchy, i przerywa blok. Wygrywa ostatnio wciśnięty ruch, czas leczenia bez zmian. Przeglądarka bez okna, 20 Mb/s i pełna prędkość, 960×540 i emulacja dotyku 844×390, brakujące pliki, dwanaście przypadków leczenia, bez błędów konsoli. Bez fizycznego telefonu i pada. Muzyka: autor chce kierunku 16-bitowego i próbuje utworów w Suno.

2026-12-14 — Pad, Claude, na życzenie autora (w walce działał dobrze, kulało menu i przyciski górne). Nowy układ w PAD_PLAY: LB paruje, LT unik, RB atak, RT mocny cios, reszta bez zmian. W menu i scenach działa PAD_MENU (A zatwierdza, B wraca). Pamiętany jest przycisk, a nie akcja, więc A z menu nie wywołuje skoku. Ruch po listach prowadź przez moveMenu(), a w kapliczce przez shrineMove(); holdMenu() przewija przytrzymany kierunek na klawiaturze, padzie i dotyku. Podpowiedzi pisz przez walkKey(), sceneKey(), padName() i byTouch(), nigdy na sztywno „E”. pad.js obsługuje proby.html, kat.html i szlak.html. Przyciski dotykowe znikają podczas gry padem i wracają po dotknięciu ekranu. Symulowany pad w przeglądarce bez okna, 960×540 i emulacja dotyku 844×390: tytuł, chata, wszystkie menu, śmierć, próby, Nawia 1, 5 i 7 oraz pisanie IX, bez błędów konsoli. Bez fizycznego pada po zmianie układu i bez odsłuchu.

2026-12-14 — Claude na uwagę autora poprawił przebudzenie w chacie (drawWake, stepWake). Gromnica schodzi ze stołu do ręki i stół zostaje pusty, maska przysłania widok i ten sam pokój traci barwy poza czerwoną nicią, a do drzwi Kat odwraca się widocznym ruchem. Obrazy bez_gromnicy, przez_maske, gromnica i maska powstają z izba.png przez python art_src/hd/chata/popraw.py (Pillow, numpy, opencv-python), uruchamiaj go po pakuj.cjs. Przeglądarka bez okna 1440×810 i emulacja dotyku 844×390, kroki symulacji, Esc na każdym etapie, szybkie stukanie E i kontynuacja bez błędów konsoli, bez fizycznego telefonu, pada i odsłuchu.

2026-12-14 — Claude na życzenie autora. Tła V–IX nie zanikają już na granicach. roadPanorama() ustawia sąsiednie obrazy obok siebie jak w II–IV, a paintJoint() zakrywa łączenie skałą, dębem, brzozą lub stemplem z pan_laczniki.webp (skała bez soli, jointArt()). Granica z tablicy bounds mija środek ekranu na tym polu. Nie wracaj do przenikania ani mgły między obrazami. Przeglądarka bez okna, wszystkie 22 przejścia po przeniesieniu postaci w 960×540 i emulacji dotyku 844×390, bez błędów konsoli, dziur i skoków tła. Bez fizycznego telefonu i pomiaru płynności.

2026-12-14 — Claude po uwadze autora, że Strzyga jest za trudna dla słabszych graczy. Strzyga ma 600 zdrowia, obrażenia 15/19/18, dłuższe zapowiedzi, pełny postój po ciosie i STRZYGA_RAGE 1,15 w drugiej fazie. Słona Wdowa ma 750 i obrażenia 19/13/16/20, Pani Połonin 21/25. Trudność mierz profilem nowicjusza, który przegapia co trzeci atak, bo dawny „słaby” zawsze idealnie uciekał. Tabela w zlecenia/PRZEJSCIE.md. Bez fizycznego telefonu, pada i odsłuchu.

2026-12-14 — Claude. Autor uznał trudność po G2 za dobrą (dla niego łatwa, dla słabszego gracza w sam raz). Popielnika i Utopca nie da się już zranić, dopóki się nie podniosą, a wrogów w zgromadzeniach, dopóki się nie pojawią (invulnerable()). Cios w tym czasie odbija się z iskrą. Skrypt w przeglądarce bez okna, Kat tuż obok tnący od pierwszej chwili: wcześniej wróg ginął po 0,52 s bez ataku, teraz zawsze zdąży uderzyć. Bez ponownego przejścia całej gry i fizycznego telefonu.

2026-12-14 — Żywsi wrogowie, Claude, na życzenie autora. HASTE (1,4) skraca recover i cd wszystkich zwykłych wrogów oraz recover bossów, hurried() podnosi prędkość pościgu najwolniejszym (limit 105, Kat ma 118), again() daje drugi cios Biesowi, Marszałkowi i Węglarzowi, backstep() cofa bossów po ataku. Pani Połonin ma łagodniejsze 1,1 zamiast HASTE. Areny mają krótsze rest i recover w areny.js. Zapowiedzi i obrażenia bez zmian. Zdrowie bossów I–IX to teraz 800, 800, 880, 1210, 1870, 1470, 2020, 2200 i 2170, co zastępuje liczby z wpisu G2 poniżej. Pomiary w zlecenia/PRZEJSCIE.md. Automat bez fizycznego telefonu, pada, odsłuchu i walk samym dotykiem.

2026-12-14 — G2, Claude. Pełny raport w zlecenia/PRZEJSCIE.md. Zdrowie bossów I–IX to 960, 960, 1090, 1510, 1870, 1470, 2020, 2200 i 2170, nowe ceny ulepszeń i darów, obrażenia na arenach liczone przez dmgMul(), 11 wrogów odsuniętych od kapliczek, stare Tatry bez numeru save.run zachowane po przejściu z IV przez V i VI. Autor chce lekkiego wyzwania, bez przesadnej trudności. Automat przeszedł I–IX dwa razy z nietykalnością na szlaku i bez niej u bossów, osobno od dziewiątego dzwonu przez Nawię i epilog do menu, bez błędów konsoli. Bez fizycznego telefonu, pada, odsłuchu i walk samym dotykiem. Dołączono G1 Codexa.

2026-12-14 — G1 na codex/final. Księga dróg obejmuje 53 nowe miejsca w V–IX, a Próby mają dziewięć kart z wyborem fazy i bezpośrednimi wejściami na trzy dodatkowe areny. W Edge na komputerze i w emulacji dotyku 844×390 sprawdzono 53 miejsca, 18 wejść i niezmieniony zapis testowy bez błędów konsoli, na komputerze także ponowienie po symulowanym zwycięstwie na trzech arenach, bez pełnych walk, pada i fizycznego telefonu.

2026-12-14 — Claude po przeglądzie K3, F1 i F2. Po ukończeniu gry wybór X otwiera Nawię od brzegu (game.toNawia, save.nawia wraca do 1), a menu i pauza pokazują IX na mapie Źródła. Zapis credits znika przy wejściu do pokoi 1–8. Brakujący obraz w finale nie zatrzymuje już napisów. Napis „Pomódl się” czeka, aż zniknie tytuł krainy. Wbudowana przeglądarka 1440×810 od izby żony do menu o świcie oraz 844×390 od napisów, wybór VIII i X, Kontynuuj i pokój 8, z ustawionym zapisem i krokami symulacji, bez błędów konsoli, bez odsłuchu, pada, fizycznego telefonu i pełnej kampanii.

2026-12-14 — Na życzenie autora pod logo pozostał tylko podpis „Twórca - Adrian Penny”. Plansza trwa 8 s, w Edge 1440×810 i 844×390 sprawdzono wznowienie napisów, zapis ukończenia i powrót do menu.

2026-12-14 — F2 na codex/final. Deszcz w dziewięciu krainach, zachód, noc, świt, napisy z podpisem Adrian Penny, zapis credits na czas napisów oraz finished, menu o świcie i powrót do Starej jodły. Edge 1440×810 i dotyk 844×390 od ustawionego pokoju 7 do menu, przewijanie, odświeżenie w napisach i kontynuacja także z głównego adresu, bez błędów konsoli, pełnej kampanii, fizycznego telefonu, pada i odsłuchu.

2026-12-14 — F1 na codex/final. Światło w oknie i izba w pokojach 8–9, trzy gesty, zapis unmasked i cztery obrazy w art_src/hd/epilog, po ostatnim kadrze gra czeka na F2. Edge 1440×810 i dotyk 844×390 od ustawionego pokoju 8, dojście, trzy puknięcia, rozmowa automatyczna i przyspieszana, wywołania odgłosów oraz zerowa głośność muzyki bez błędów konsoli, bez odsłuchu, fizycznego telefonu, pada i pełnej kampanii.

2026-12-14 — K3 na codex/final. Nieruchoma izba z przenikaniem dwóch obrazów, brzeg pod stopami postaci, oświetlony Maciej i niski szafot w oknie celi. Edge 1440×810 oraz dotyk 844×390 bez błędów konsoli, pokoje 1–8 z ustawianiem pozycji przy odbiciach, rozmowa, pauza, odświeżenie, powrót ze wspomnienia, przeprawa, gest i wczytanie pokoju 8, bez pełnej kampanii, fizycznego telefonu, pada i odsłuchu.

2026-12-14 — Claude po przeglądzie K2 i E1–E5. Na przeprawie każda dusza zatrzymuje Kata na cztery nuty, a dusze odpływają po ostatniej. Maciej stoi w świetle, imię na pomoście jest złote i leży na wodzie, tła Nawii na telefonie nie są rozciągane. Wybór VIII i IX z menu otwiera mapę także po wejściu do Nawii (game.onTrail), Kontynuuj wraca do Nawii. Wbudowana przeglądarka 1440×810 i 844×390 z ustawionym zapisem i krokami symulacji, bez błędów konsoli, bez odsłuchu, pada i fizycznego telefonu. Reszta poprawek czeka w zlecenia/K3_POPRAWKI.md.

2026-12-14 — E5 na codex/final. Pomost, gest pisania imienia i jednorazowy akord (save.pierChord), mgła i zapis pokoju 8, który pozostaje czarny do F1. Edge 1440×810 i dotyk 844×390, przejście 6–8, przerwanie i wznowienie liter, pauza, symulowane dwie minuty trzymania i utrata fokusu, wcześniejsze puszczenie, pojedyncze wywołanie akordu i wczytanie pokoju 8, bez odsłuchu, fizycznego telefonu, pada i pełnej kampanii.

2026-12-14 — E4 na codex/final. Przeprawa z Welesem, ośmioma duszami i Maciejem, za zgodą autora melodia powtarza 72 i 71 przed 68. Edge 1440×810 i 844×390, klawiatura i gest gałki, cofanie, skoki, blokada bez światła, 32 wywołania nut i wejście do pokoju 7, bez odsłuchu, fizycznego telefonu i pada.

2026-12-14 — E3 na codex/final. Rozmowa z żoną w izbie i X wspomnienie Oddech z powrotem do pokoju 5. Edge 1440×810 i dotyk 844×390, ustawienie pozycji, odświeżenie w rozmowie, gest, zapis tenthFlame i wejście do pokoju 6, bez odsłuchu, fizycznego telefonu i pada.

2026-12-14 — E2 na codex/final. Trzy drogi z odbiciami i rękawami, błędna odpowiedź cofa bez kary. Edge 1440×810 i dotyk 844×390 z wyciszeniem i ustawianiem pozycji, pomyłka i przejście 1–5 bez utraty popiołu, bez fizycznego telefonu i pada.

2026-12-14 — E1 na codex/final. Wejście po IX do pokoju 1 Nawii, brzeg, unoszenie gromnicy, zapis w Źródle, wybór X i tymczasowe wyjście do menu. Edge 1440×810 i dotyk 844×390 bez błędów konsoli, sprawdzono zapis bez nawia, blokadę X, przejście po ustawieniu pokonania Odbicia i teleportacji, ruch, skok, światło, wyłączenie walki, wyjście, wybór X i Kontynuuj po zamknięciu karty, bez pełnej kampanii, pada, fizycznego telefonu i odsłuchu.

2026-12-14 — K2 na codex/final. Większa chata, ruch podczas pytań Odbicia, bezpieczna kapliczka i powrót z Diablaka, wybór IX z próby, skalny grunt, pisanie piórem z szelestem i przejściami oraz wygaszenie brzegów wspomnień na telefonie. Edge 1440×810 i 844×390, klawiatura i emulacja dotyku bez błędów konsoli. Sprawdzono pukanie, obie kwestie bez obrażeń, po 720 kroków postoju w obu miejscach, powrót wrogów po wczytaniu, walkę z Matką, dzwon, wybór IX, pisanie z przerwą i powtórkę. node --check game.js i test aren OK. Testy automatyczne z teleportacją i ustawieniem stanów Odbicia. Bez pełnej kampanii, fizycznego telefonu, pada i odsłuchu.

2026-12-14 — D3 na codex/final. IX „Własną ręką” po dziewiątym dzwonie, sześć sekund pisania z przerwami, zapis ninthFlame po scenie i powrót do menu do czasu E1. Edge 1440×810 i 844×390 z ustawioną śmiercią bossa, teleportacją i przyspieszonym czasem, klawiatura, mysz, emulowany pad i dotyk, przerwanie, wznowienie, Esc, odświeżenie i powtórka bez błędów, bez pełnej kampanii, odsłuchu i fizycznych urządzeń.

2026-12-14 — D2 na codex/final. Druga kwestia Odbicia zatrzymuje walkę, znak przy 875 czeka na ninthFlame, a zakończenie ma jeden tekst. W Edge 1440×810 i 844×390 z teleportacją i ustawieniem fazy, zwycięstwa oraz flagi sprawdzono pauzy bez obrażeń, ponowienie, tryb próby, znak i ekran końca bez błędów, bez pełnej walki, fizycznego telefonu i pada.

2026-12-14 — D1 na codex/final. Chata na polu 712, ciemne okno, pukanie i zapis knocked, Wiślanica na 694. W Edge 1440×810 i 844×390 po teleportacji sprawdzono widoczność, powtórzenie klawiaturą i dotykiem, odstępy w Web Audio oraz odświeżenie bez błędów, bez odsłuchu, fizycznego telefonu i pada.

2026-12-14 — C4 na codex/final. Ósmy dzwon uruchamia „Twarz szeptuchy”, a waxScene.after po ostatniej kwestii zapisuje eighthFlame i 1200 popiołu oraz przywraca Kata na polu 454 z zachowaniem zdrowia i świec. W prywatnym Edge 1440×810 i 844×390 sprawdzono po teleportacji do walki klawiaturę, gesty dotykowe, wyciszenie muzyki w pomiarze, dojście do pola 528, odświeżenie i powtórkę z kapliczki bez drugiej nagrody i błędów konsoli, bez odsłuchu, fizycznego telefonu, pada i pełnej kampanii.

2026-12-14 — C3 na codex/final. Wspólna tabela aren i pojedynek z Matką na Diablaku, bez zakończenia z C4. Edge 1440×810 i 844×390 bez błędów, po teleportacji skrypt klawiatury bez nietykalności i odnawiania sił wygrał pierwszą próbę w 50,6 s ze 136 PŻ, a końcową w 53,15 s ze 112 PŻ. Sprawdzono pięć ruchów, oba rodzaje trafień w sabacie i skok (osobna ustawiona faza II), śmierć, ponowienie, pominięcie areny na wschodzie i po eighthFlame, wyjścia po Kantorze i Flisaku oraz test aren OK, bez pełnej kampanii, walki samym dotykiem, fizycznego telefonu, pada i odsłuchu.

2026-12-14 — K1 na codex/final. Poprawiono wybór VIII i IX, przebudzenie, oba obrazy chaty, kwestię Kantora, fale i światło chóru. Test aren OK, w Edge bez błędów sprawdzono odblokowanie ustawioną flagą, 65 s symulacji, klawiaturę, dotyk 844×390 i walkę po teleportacji, także z ustalonym losowaniem, bez fizycznego telefonu i pada. Na prawym skraju przyciski częściowo zasłaniają światło.

2026-12-14 — C2 na codex/final. Autor zatwierdził Matkę Niepogody i Diablak, sprawdzono wymiary, przezroczystość arkuszy oraz podgląd WebP, bez integracji walki z grą.

2026-12-14 — C1 na codex/final. Podzielono wybór VIII i IX oraz dodano pola zapisu, w Edge klawiaturą i dotykiem 844×390 sprawdzono blokadę, ustawione odblokowanie oraz napis po teleportacji, zapis z 5176d24 zachował pozycję 8468 × 430 i 713 popiołu, bez pełnego przejścia i fizycznego telefonu.

2026-12-14 — B3 na codex/final. Po siódmym dzwonie dodano spojrzenie Macieja i przenoszenie seventhFlame, w Edge z ustawionym zwycięstwem, teleportacją i przyspieszonym czasem sprawdzono klawiaturę, gest w 844×390, ponowny dzwon i powtórki I–VII z kapliczki bez błędów, bez fizycznego telefonu, pada i odsłuchu.

2026-12-14 — B2 na codex/final. Dodano trzy czerwone ściegi w ośmiu krainach bez przesunięć, na zrzutach Edge po teleportacji sprawdzono widoczność i odległości od obiektów bez błędów konsoli, bez pełnego przejścia i fizycznego telefonu.

2026-12-14 — B1 na codex/final. Nowa pokuta w I zaczyna się w chacie, a w Edge sprawdzono E, Esc, limit 20 s, dotyk 844×390, emulowany pad, kontynuację, Jurę i próbę Łańcuta bez błędów, bez fizycznych urządzeń, odsłuchu i testu śmierci.

2026-12-14 — A7 na codex/final. Kantor nuci w przerwach, po otwarciu śpiewnika kończy na 68 i milknie, a w Edge po śmierci i ponowieniu sprawdzono wywołania Web Audio, pojedynczy wers 64–67–69–72–71–68, przejście dalej i wyciszenie na 844×390 bez błędów, bez odsłuchu i fizycznego telefonu.

2026-12-14 — A6 na codex/final. Flisak ma sześć póz, smugi, kołysanie i przesunięcie kamery na dotyku, a w Edge po celowej śmierci skrypt klawiatury wygrał drugą próbę w 39,62 s ze 160 PŻ bez ułatwień, sprawdzono pięć ruchów, ogłuszenie, dotyk skoku, ataku i parowania oraz ustawione x=370 w 844×390 bez błędów, bez pełnej walki samym dotykiem, pada i telefonu.

2026-12-14 — A5 na codex/final. Walka Kantora i wspólna logika z areny.js, parowanie i kontra, chór oraz ściana z przerwą. Test wzoru OK, node --check obu JS, prywatny Edge przez HTTP 1440×810 i 844×390 bez błędów, teleport na arenę, osobna śmierć i ponowienie, na każdym ekranie dwie próby skryptem klawiatury bez ułatwień (pierwsza bez ciosów przez błąd testu, druga wygrana w 34,05 s z 92 PŻ), pięć ruchów i ogłuszenie po parowaniu, bez fizycznego telefonu, pada i odsłuchu.

2026-12-14 — A4 na codex/final. Kamienna posadzka, tratwa, fale i zapowiedzi oraz favicon ze świecą. Edge HTTP 8000, 1440×810 i 844×390, pole 780 i obie areny po teleportacji, bez błędów i 404, node --check game.js OK, bez fizycznego telefonu i pełnych walk.

2026-12-14 — Cały plan dokończenia gry jest w `zlecenia/00_START.md`: 27 małych zadań od szlifu Jury do wydania 1.0, z tekstami, liczbami i promptami. Wykonuj jedno naraz i czekaj na „dalej” autora. Logika walk Kantora, Flisaka i Matki Niepogody jest gotowa w `zlecenia/wzory/areny.js`, test `node zlecenia/wzory/test_aren.cjs`. Nie jest jeszcze podpięta do gry.

2026-12-14 — Etap 1 na codex/jura-pieniny-szlif od 6dce546. Zaćmienie w ruiny.png i sokolica.png, także w tłach wyboru rozdziałów (panel przyciemnia słońce). Pamięć V odsłania przezroczysty jakub.png litera po literze. W IX powtórzyć charakterystyczne małe „k” Jakuba. Górne ramię jest bardzo długie, sięga nad „u” i kończy się haczykiem zagiętym w dół i do środka. W VI po geście przejście do list_otwarty.png ze śladem wosku. Słowa matki bez zmian. Czas w stepWax, obrazy na żądanie, odbudowa przez node art_src/hd/jura/pakuj.cjs z sharp.

Edge, klawiatura i emulacja 844×390, node --check game.js, bez błędów konsoli. Menu, jura.html, pieniny.html, teren, śmierć przez bezczynność i ponowienie obu aren. Po przeładowaniu pierwsza aktywna próba każdego bossa wygrana skryptem bez nietykalności i dodawania wytrzymałości, po 136 PŻ. Teleportacja, wyłączenie zwykłych wrogów i przyspieszanie symulacji. Dzwony i gesty, osobny test kampanii z ustawionymi zwycięstwami V→VI→VII zachował 452 popiołu i 2 poziomy wytrzymałości. W emulacji napis o kierunku jest czytelny, dotyk zasłania część starych znaków przy podłożu. Uwzględnić to w etapie 2. Bez fizycznego telefonu, pada, odsłuchu i pełnego ręcznego przejścia. Czeka na ocenę autora przed etapem 2. Bez publikacji.

2026-12-14 — Claude poprawił błędy z przeglądu ośmiu rozdziałów. Przejście dzwonem do następnej krainy obsługuje jedna funkcja nextChapter() z listą ROAD. Nowa pokuta dostaje numer save.run. Zapis następnej krainy z tej samej pokuty zostaje i przyjmuje zdobyty popiół oraz ulepszenia (joinSave), a z innej pokuty jest zastępowany. Popiół przechodzi z graczem, więc w opuszczonej krainie zostaje 0. Wyjątek dotyczy starszych zapisów bez numeru, przy wyjściu z Pienin istniejące Tatry zostają zachowane. Nowe pole, które ma przechodzić dalej, dopisz do CARRIED. Szybowanie działa też w Jurze i Pieninach. Areny Kantora i Flisaka mają zwykły HUD ze świecami, muzykę bossa i liczą śmierci. Kwestię Odbicia widać 3,4 s przed pierwszą walką, przy kolejnych próbach walka rusza od razu (save.heard). W Źródle kapliczka i znak mówią o siódmym dzwonie.

Wbudowana przeglądarka z ustawionymi zapisami. Sprawdzono przejścia I→II, IV→V→VI→VII oraz powrót z V do VI, szybowanie w Jurze, śmierć u Kantora, dwa wejścia do Odbicia i arenę Flisaka w emulacji telefonu 844×390. Bez błędów w konsoli. Bez pełnego przejścia, odsłuchu, pada i fizycznego telefonu. Do zrobienia dla Codexa zostały czarne słońce na tłach ruiny i sokolica, rozłożony list w VI wspomnieniu, odręczny podpis „Jakub”, malowane fale i podłogi aren oraz bogatsze walki z Kantorem i Flisakiem.

2026-12-14 — Na polecenie autora scalono z main gałąź codex/gromnica-fabula do 71c7a2f. Osiem rozdziałów, w tym Łańcut w I, Jura w V i Pieniny w VI. Pliki gry identyczne z testowaną wersją poniżej. Po scaleniu sprawdzono składnię game.js i lancut.js.

2026-12-14 — Lokalnie na codex/gromnica-fabula. Osiem rozdziałów. Po IV kampania przechodzi przez #doliny, #przelom do #turnie. Próby z IV mają końcówkę -proba, osobne wejścia jura.html i pieniny.html mają własne zapisy. Nowe klucze gromnica_<hash bez kratki>_v1. Istniejące Tatry zachowują postęp. V i VI po 900 pól, 12 obszarów, 6 kapliczek, 14 urn, 2 skróty, 4 zgromadzenia, po 31 wrogów na drodze i 16 w falach. Chórzysta i Topielica to lokalne warianty węglarza i wypalonego. Sekret przy ósmej urnie (trailSecret). Od 849 arena w echoRoom.arena, pełne zdrowie przy wejściu i po ponowieniu. Po walce dwa gesty przy świetle, powrót na pole 856, dzwon na 888. Pamięć wosku V i VI (fifthFlame, sixthFlame). Źródła w art_src/hd/jura, odbudowa przez node art_src/hd/jura/pakuj.cjs z sharp. Księga dróg i osobne próby bossów nadal I–IV. Bez publikacji.

Edge, klawiatura i emulacja 844×390. Obie drogi przebiegnięte skryptem do aren bez teleportacji, z nietykalnością i wyłączaniem wrogów w zgromadzeniach. Osobno po teleportacji skrypt wygrał obie walki bez ułatwień w walce. Testy z ustawionymi stanami obejmowały śmierć i ponowienie, skróty, sekret, odczyt, menu, przejścia IV–VII, zachowanie starego zapisu Tatr i powtórki V–VI. Dotykiem m.in. skok i gest. Bez ręcznego przejścia od początku do końca, oceny balansu, fizycznego telefonu, pada i odsłuchu.

2026-12-13 — Autor chce, by Jura i Pieniny dorównywały długością wcześniejszym mapom lub były dłuższe. Cel roboczy to dwie osobne przewijane krainy po minimum 900 pól każda, z kapliczkami, skrótami, przeciwnikami i własnym bossem. Siedem ekranów pozostaje wyłącznie próbą. Pełne szlaki i wspomnienia V–VI nadal do wykonania.

W próbie po sześć póz Kantora i Flisaka z arkuszy *_ruch.png, odbudowa przez node art_src/hd/jura/pakuj.cjs. Kartki i echo Kantora, rozpryski i przeciwne nurty Flisaka. Edge bez błędów, Kantor klawiaturą i Flisak dotykiem w emulacji 844×390, oba zwycięstwa z teleportacją, nietykalnością i odnawianiem wytrzymałości. Bez testu balansu, fizycznego telefonu, pada i odsłuchu. Lokalnie do oceny.

2026-12-13 — Autor doprecyzował zakres jako Jura i Pieniny. Lokalna próba jura.html i pieniny.html bez zapisu, siedem ekranów w game.js (passageRooms), Kantor i Flisak z jedną pozą i dwiema fazami fal. E lub gałka w górę przy świetle. Grafiki przez node art_src/hd/jura/pakuj.cjs z sharp. Kampania nadal bez nowych rozdziałów. Pełne animacje, wspomnienia V i VI, balans i rozbudowa szlaków pozostają do zrobienia.

Edge, siedem ekranów, walki klawiaturą z teleportacją, nietykalnością i odnawianiem wytrzymałości, śpiewnik, list i powrót do menu bez zapisu. Start Pienin i skok dotykiem w emulacji 844×390. Bez pełnego przejścia skokami, fizycznego telefonu, pada i odsłuchu.

2026-12-13 — Podhale i Jura na codex/gromnica-fabula. Za kapliczką Morskie Oko (530) kręgi na brzegu otwierają widzenie szafotu. W Echu Jury z Żywca pergamin pokazuje spalony klasztor. Tekst zależy od sealFound, zamknięcie zapisuje verdict i przywraca rynek. Obrazy szafot i klasztor przez tools/build_tla.py --wosk. Układ kampanii bez zmian. Pełna Jura z Kantorem nadal w planach.

Edge, klawiatura i emulacja dotyku 844×390. Obie sceny, pieczęć w Tatrach, przejście przez Małą Austrię, dwa warianty tekstu i powrót na rynek. Teleportacja, wyłączeni wrogowie, ustawione sealFound w Żywcu. Bez pełnego przejścia, fizycznego telefonu, pada i odsłuchu. Lokalnie do oceny.

2026-12-13 — codex/gromnica-fabula. IV „Pęknięta pieczęć” po dzwonie Pani Połonin, gest podniesienia wzroku i pierwsze użycie imienia Jakub. Ostap ma pięć kwestii i dawną jednorazową nagrodę. Echa krain mają osobną stronę, Pamięć wosku kolejne strony po pięć wpisów. Dostępne I–IV. Zapis fourthFlame i sealFound. Pieczęć za Zawratem na polu 467. Zastosowano punkt 8 uwag Claude’a w obecnej kolejności map. Odbicie nadal kończy obecną VI mapę, docelowo IX. W I nowa poza dłoni, w II trzy ściegi. Odbudowa przez tools/build_tla.py --wosk i --lancut. W fosie skorygowano tło, w kaplicy pasek życia. Ukończona próba Łańcuta pozwala zacząć od nowa, zapis kampanii pozostaje osobny.

Edge, klawiatura i emulacja 844×390. Sprawdzono rozmowę, IV, przejście do Tatr, podniesienie pieczęci, odczyt, powtórki, trzy strony z dziesięcioma wpisami testowymi w pamięci, restart próby, brzeg, pasek Strzygi i kwestie Odbicia. Ustawione stany, teleportacja, wyłączani wrogowie, wymuszone zwycięstwa. Bez pełnego przejścia, fizycznego telefonu, pada i odsłuchu. Lokalnie, bez wysyłania.

2026-12-13 — Knieja, pole 616 przed Progiem ciszy. Odczyt imienia na dębie zapisuje oakRead i zmienia powitanie Leszego. Po dzwonie Pamięć wosku III „Maciej” niezależnie od dębu. Obrót maski, czerwony węzeł, portret z Łańcuta i powrót słów z szafotu. thirdFlame przechodzi na Połoniny, powtórki w Echach krain. Obrazy w art_src/hd/echa, odbudowa przez tools/build_tla.py --wosk. Śmiech syntetyczny do oceny. Edge, klawiatura i emulacja 844×390, dąb, Leszy, dzwon, gest, przejście na Połoniny, odświeżenie i powtórka. Testy z teleportacją, wyłączonymi wrogami i ustawionym pokonaniem bossa, bez pełnego przejścia, fizycznego telefonu, pada i odsłuchu. Lokalnie na codex/gromnica-fabula.

2026-12-13 — Pamięć wosku II „Dom” po dzwonie Wdowy. Gest przesuwa stołeczek, słychać pukanie, prośba żony wyświetla się jako napis. Echa krain przy kapliczce odtwarzają odkryte I i II. nextChapterSave przenosi firstFlame i secondFlame. Grafiki dom i stolek w art_src/hd/echa, odbudowa przez tools/build_tla.py --wosk. Pogórze i San opisane w przejściu, bez osobnej mapy. Edge, klawiatura i emulacja 844×390, ustawione zwycięstwa, teleportacja, przeniesienie obu flag z kampanii do Kniei, odczyt po odświeżeniu i obie powtórki. Bez pełnego przejścia, fizycznego telefonu, pada i odsłuchu. Lokalnie do oceny.

2026-12-13 — Łańcut na codex/gromnica-fabula. Za wsią i w świeżej próbie Ogrody milczenia (8), Czarna fosa (9), Bastion straży (10). Na dziedziniec przez belki i Hajduka albo po zbadaniu nici na aniele (bit 8 castleScenes) i pokonaniu Utopca. Z dziedzińca w lewo przez bastion do fosy. Po dzwonie stan wax, gest osłonięcia gromnicy zapisuje firstFlame. Cztery obrazy przez tools/build_tla.py --lancut. Edge, klawiatura i emulacja dotyku 844×390, skoki po belkach, oba wejścia, odczyt nici, symulowany starszy zapis, powrót na trakt, gest i przejście do ending. Testy z teleportacją, obniżonym zdrowiem wrogów i ustawionym zwycięstwem nad Strzygą. Bez pełnej kampanii, fizycznego telefonu, pada i oceny balansu. Lokalnie do oceny.

2026-12-13 — Łańcut pozostaje finałem Rozstajów. Pierwsze opcjonalne przejście za portretem Mrokowida otwiera Chór muzykantów (castleRoom 7). Cztery podesty, kołysanka przy pulpicie, 120 popiołu raz (bit 7 castleScenes), obustronny skrót na dziedziniec (choirDoor), dolne wyjścia do galerii i kaplicy. Grafiki chor.png i balkon.png składa tools/build_tla.py --lancut. Edge, skoki klawiaturą i dotykiem w emulacji 844×390, odczyt skrótu po odświeżeniu, oba dolne wyjścia, powtórzenie nut bez kolejnej nagrody. Ustawiony postęp do galerii, teleportacja przy wejściach. Bez odsłuchu, fizycznego telefonu, pada i pełnej kampanii. Lokalnie do oceny.

2026-12-13 — Zamek w Łańcucie dołączony lokalnie do Rozstajów od pola 565. Wcześniejszy dwupokojowy prototyp zastąpiła próba lancut.html (index.html#lancut, osobny zapis gromnica_lancut_v1). Siedem komnat, polonez, trzej strażnicy, skrót, dwie fazy Strzygi, wieża. Zamek widoczny przez rozbity witraż i z wieży ma perspektywę poprawioną według uwag autora. game.js obsługuje pokoje, walkę i zapisy, lancut.js maluje i ładuje grafiki na żądanie. Odbudowa przez python tools/build_tla.py --lancut. Nowe pola castleScenes, castleGuards, shade.room, kapliczka 5. Zatwierdzono Kantora w V i pożegnanie w X.

Edge, klawiatura i dotyk w emulacji 844×390. Testy z teleportacją, częściowo z nietykalnością i wymuszeniem fazy oraz śmierci bossa. Sprawdzono wszystkich strażników, skrót, kapliczkę, wczytanie, powrót po śmierci, odzyskanie 123 popiołu, wejście z traktu i przeniesienie 888 popiołu do Żupy. Bez pełnego przejścia, fizycznego telefonu, pada i oceny balansu. Lokalnie do oceny.

2026-12-13 — Autor zatwierdził Kantora i finał w Nawii. Lokalny prototyp lancut.html i lancut.js na codex/gromnica-fabula. Osobna scena bez walki i zapisu. Kapliczka, brama, polonez sześciu par, zatrzymanie tańca gromnicą pod żyrandolem, szept przy prawych drzwiach i powrót lewymi. A/D, spacja, E lub dotyk. Fasada według zdjęć autora. Odbudowa natywnych grafik z art_src/hd/lancut/ przez python tools/build_tla.py --lancut. Nie wymaga Real-ESRGAN. W Edge sprawdzono przejście w obie strony i powtórzenie sceny klawiaturą i dotykiem w emulacji 844×390. Bez testu fizycznego telefonu i odsłuchu. Kampania bez zmian. Najpierw ocena autora.

2026-12-13 — Lokalny dokument propozycja_fabuly_dla_claude.txt uwzględnia poprawki_fabuly_od_claude.txt. Plan dziesięciu rozdziałów, imię Jakub w IV, prawda o wyroku w IX, sens obrzędu w X. Do oceny autora pozostają Kantor w spalonym klasztorze i grywalne pożegnanie w Nawii bez kolejnej walki. W grze nadal sześć rozdziałów, bez zmian kodu i zapisów.

2026-12-13 — Na polecenie autora usunięto z repo starą kopię gry Podglad-Gromnica-Zupa i 16 nieużywanych plików z assets (dawne wersje Kata, stare podglądy i tła). Wszystko można odzyskać z historii gita, commit 1e0b3db. Starsze wpisy poniżej, które odsyłają do tego folderu, są historyczne.

Osobna przeglądarka Edge: wszystkie strony HTML z katalogu głównego i start sześciu krain, bez brakujących plików i błędów.

2026-12-13 — Odchudzenie gry bez zmiany wyglądu i rozgrywki. Obraz rysuje się 60 razy na sekundę, tyle ile liczy się ruch (frame w game.js), a nie tyle, ile odświeża monitor. Zapasowa wersja pikselowa (levelCanvas, layers, tlo1) powstaje dopiero, gdy brakuje plików HD. Z assets/sprites.webp usunięto dawnego rycerza, pozostałe 37 klatek ma te same piksele. Tła Rozstajów, arkusz wrogów i Popielnik wczytują się tylko w krainach, które ich używają. Szesnaście plików PNG ma obok bezstratną kopię .webp i to ją bierze gra przez slim(). Po każdej podmianie PNG z listy w tools/build_lekkie.py uruchom ten skrypt, bo inaczej gra pokaże starą wersję.

Osobna przeglądarka Edge, 3840×2160, monitor 240 Hz. Obciążenie karty z około 91% do 26%, procesora z około 60% do 35%, pobieranie przy starcie mniejsze o 5 do 13 MB. Na ekranie 60 Hz zysk z rysowania będzie mały. Pamięć karty na komputerze nie spadła wyraźnie. Porównano 243 ujęcia w sześciu krainach z poprzednią wersją przy tych samych klawiszach, a w emulacji telefonu cztery krainy. Różnice są niewidoczne, stan gry ten sam. Sprawdzono też brak wybranych plików. Bez walk z bossami od początku do końca, komnat Echa, pada i fizycznego telefonu. Lokalnie do oceny.

2026-12-13 — Wszystkie malowane tła sześciu krain, wspomnień, komnat Echa i menu mają ostrzejsze wersje w assets/tla/ (duze dla komputera, telefon dla telefonu, spis w tla.js). Powiększył je program Real-ESRGAN. Budowa: python tools/build_tla.py <folder programu> [nazwy]. Wczytuje je painting() w game.js, a gdy wersji brakuje, gra bierze dotychczasowy plik. Wycinki z powiększonych obrazów przeliczaj przez zoomOf(). Po każdej podmianie tła w assets lub art_src uruchom skrypt dla tej nazwy, bo inaczej gra pokaże starą wersję. Pliki źródłowe bez zmian.

Sprawdzono wczytanie sześciu krain w zestawie dla komputera i telefonu bez błędów oraz zrzuty w 3840×2160. Nie zmierzono przycięć przy wejściu na nowy widok ani zużycia pamięci na fizycznym telefonie. Lokalnie do oceny.

2026-12-13 — Autor zgłosił niską jakość obrazu, szczególnie teł. Gra na komputerze rysuje teraz do 6 pikseli na jednostkę zamiast 4 (RS w resize), więc na monitorze 4K postać, podłoże i rekwizyty są ostrzejsze. Na telefonie nadal najwyżej 3. Tła pozostają miękkie, bo same obrazy są za małe, a większych oryginałów nie ma. Powiększenie przy 1080p (przy 4K dwa razy większe) wynosi w Rozstajach 1,2, w Żupie 1,3–1,6, w Kniei 1,2–2,2, na Połoninach 1,6–3,5, w Tatrach 1,3–1,9, a w Źródle 2,9. Przy nowych tłach jeden widok na jeden obraz, nigdy dwa ani trzy.

Sprawdzono Rozstaje, Żupę i Tatry w 3840×2160 bez błędów. Średni czas klatki prawie bez zmian, malowanie nowego odcinka podłoża trwa około 20 ms dłużej. Bez fizycznego monitora 4K i telefonu. Lokalnie do oceny.

2026-12-13 — Claude poprawił ruch Kata z istniejących rysunków. W biegu nogi naprawdę się zmieniają: w drugim kroku dalsza noga jest w cieniu i niesie ciężar, a bliższa przechodzi przed nią. Druga połowa cyklu to teraz klatki 29, 24, 25, 26, 27, 16, z płynniejszym ruchem ręki. Dodano hamowanie (klatki 123, 42, 43), nawrót (123, 41) i wybicie z biegu (9, 10, 11, 35), z latarnią przenoszoną w locie od pasa do piersi. Załatano dziurki w futrze, dłoni i toporze. Prędkości, skok, unik i czasy walki bez zmian. Po pakuj.cjs uruchom raz python art_src/hd/bohater/rys/v7/popraw.py (Pillow, numpy, opencv-python).

Wbudowana przeglądarka. Porównanie klatka po klatce ze starą wersją dało te same prędkości w biegu, zatrzymaniu, nawrocie i skoku. Sprawdzono ataki, unik i gardę prosto z hamowania i nawrotu, start sześciu rozdziałów, kat.html#bieg i gałkę w emulacji dotyku 844×390. Bez fizycznego telefonu, pada i pełnej rozgrywki. Lokalnie do oceny.

2026-12-13 — Gra wypełnia cały ekran telefonu. Przy dotyku szerokość widoku W rośnie z 480 do najwyżej 640 jednostek, zależnie od proporcji ekranu, a H pozostaje 270. Na komputerze W nadal wynosi 480. W kodzie świata używaj W zamiast stałych 240 i 480. Menu rysuj na 480 jednostkach przez page(), które je wyśrodkuje i przesunie strefy dotyku, a przyciemnienie tła przez dim(). safeL i safeR odsuwają paski od wcięcia na aparat. Przyciski omijają wcięcie i dolny pasek systemu. Na iPhonie bez obsługi pełnego ekranu przycisk znika, a gra dodana do ekranu początkowego ma działać bez pasków przeglądarki.

Wbudowana przeglądarka, emulacja dotyku 667×375, 844×390, 900×380, 932×360 i 1024×768 oraz komputer 1440×810. Po przeniesieniu postaci sprawdzono sześć krain, areny bossów, zgromadzenie, Echo, menu, mapę, śmierć i zakończenie. Bez fizycznego telefonu, w tym bez sprawdzenia płynności i ekranu początkowego. Lokalnie do oceny.

2026-12-13 — Na lokalnej gałęzi codex/gromnica-menu z poprawką biegu Kata przygotowano nowy ekran tytułowy, wybór sześciu rozdziałów z panoramami, ustawienia dźwięku, potwierdzenie zastąpienia zapisu, HUD, przyciski dotykowe i oprawę paneli, pauzy oraz kapliczki. Źródła w art_src/hd/menu/, odbudowa przez node art_src/hd/menu/pakuj.cjs z sharp. Płomień w medalionie gaśnie po zużyciu ostatniego leczenia. Propozycja do omówienia z autorem — ujawnianie wspomnień w świetle gromnicy. Bez zmiany fabuły.

Edge, klawiatura, mysz oraz emulacja poziomego telefonu. Sprawdzono wejście do sześciu rozdziałów, anulowanie zastąpienia zapisu, kontynuację, ustawienia, pauzę, mapę, kapliczkę, skok i atak dotykiem. Bez fizycznego telefonu, pada, odsłuchu i pełnej rozgrywki. Lokalnie do oceny.

2026-12-13 — Na codex/krok-kata poprawiono bieg Rysiego Kata. Gra i kat.html#bieg korzystają z assets/hd/kat_bieg.js. Z 16 póz atlasu wybrano 12, 40 kroków symulacji na pełny cykl przy 118 jednostkach/s. Faza i odgłosy zależą od drogi przebytej po rozstrzygnięciu kolizji. Atlas i statystyki postaci pozostają bez zmian.

Edge, klawiatura i emulacja telefonu w poziomie. Sprawdzono ruch w obie strony, zatrzymanie przy ścianach, nawrót, skok z lądowaniem w biegu i podgląd klatek. W pomiarze i nagraniu wyłączono przeciwników. Bez fizycznego telefonu, pada i pełnej rozgrywki. Lokalnie do oceny.

2026-12-13 — Autor zatwierdził Babią Jędzę, Skazańca i Wiślanicę. Na main scalono 055c0ee. Rozdział VI ma 9 spotkań z nowymi mobami i 35 przeciwników z wcześniejszych krain. Kod i atlas są identyczne z testowaną wersją.

2026-12-13 — Grywalny prototyp na codex/beskidy-moby. W VI Babia Jędza (350, 444, Diablak), Skazaniec (584, 627, Most) i Wiślanica (664, 701, Korzenie) zastępują dziewięciu przeciwników. Pozostałych 35 i boss bez zmian. Po cztery pozy i wspólne efekty z art_src/hd/zrodlo/moby.png. Odbudowa przez node art_src/hd/zrodlo/pakuj.cjs --moby z sharp.

Edge bez błędów JS, klawiatura i skok dotykiem w emulacji poziomego telefonu. Po przeniesieniu postaci sprawdzono klątwę, kruki, odnowę wytrzymałości, parowanie łańcucha, falę, zmianę miejsca i skład trzech zgromadzeń. Zgromadzenia ukończone z nietykalnością i skryptowymi obrażeniami. Bez pełnego przejścia, fizycznego telefonu, pada i oceny balansu. Lokalnie do oceny.

2026-12-13 — Na main scalono VI „Głos spod wody” (a292146). Gra ma sześć rozdziałów. W VI jest 28 przeciwników na szlaku i 16 w czterech zgromadzeniach. Brakuje unikatowych zwykłych mobów dla tej krainy. Pięć typów korzysta z zachowań i grafik poprzednich rozdziałów. Nowy boss Odbicie Kata używa animacji bohatera. Autor wskazał, że każda kraina powinna mieć własnych przeciwników.

2026-12-13 — VI „Głos spod wody” grywalny lokalnie na codex/rozdzial-vi. Uruchom zrodlo.html lub wybierz Źródło Wisły w menu Rozstajów. Piąty dzwon prowadzi do #wisla w kampanii lub #wisla-proba z próbnych Tatr. Samodzielne #zrodlo ma osobny zapis. 900 pól, 14 obszarów, 6 kapliczek, 14 urn, 2 skróty, 4 zgromadzenia. W Żywcu przy polu 613 są drzwi do wspomnień Małej Austrii i Jury. Odbicie Kata korzysta z atlasu v7, walki górskiej i dwóch kierunków fali. Źródła i odbudowa 11 obrazów przez node art_src/hd/zrodlo/pakuj.cjs (sharp).

Edge bez błędów JS. Start lokalny, klawiatura, menu i skok w emulacji poziomego telefonu. Automatyczny bieg do szóstego dzwonu z nietykalnością i zadawaniem obrażeń skryptem w zgromadzeniach i walce końcowej. Osobno po przeniesieniu na arenę skrypt pokonał bossa bez ułatwień przy drugim podejściu. Po przeniesieniu sprawdzono oba skróty, przejście obu wspomnień skokami, powrót, mapę, zapis kapliczki po odświeżeniu i przeniesienie 789 popiołu z ustawionego finału V. Bez pełnego ręcznego przejścia, fizycznego telefonu, pada i oceny balansu. Bez publikacji.

2026-12-13 — VI „Głos spod wody” na codex/rozdzial-vi jest szkicem do oceny w art_src/hd/zrodlo/index.html. Według profilu autora trasa prowadzi z Tatr przez Podhale i Orawę, Babią Górę i Żywiec do źródeł Wisły na Baraniej Górze. Odgałęzienie z Żywca przez Małą Austrię na Jurę i trzecie źródło są propozycjami. Sprawdzono pięć punktów podglądu w Edge klawiaturą i dotykiem w emulacji poziomego telefonu. Gra bez zmian.

2026-12-13 — Aktualna wersja na main obejmuje pięć rozdziałów i Rysiego Kata v7. Boss V to Opętany Gazda (9a2799f). Starsze wpisy poniżej opisują historię prac. Księga dróg oraz osobne Próby bossów obejmują I–IV.

2026-12-13 — Rysi Kat 222926d wysłany na main. Na gałęzi codex/tatry przygotowano V rozdział Podhale i Tatry. Uruchom tatry.html lub wybierz Tatry w menu Rozstajów. Kampania po IV przechodzi do #turnie, próba po IV do #turnie-proba, #tatry ma osobny zapis. 900 pól, 15 obszarów, 6 kapliczek, 14 urn, 2 skróty, 4 zgromadzenia. Opętany Gazda korzysta z mechaniki IV i własnych piorunów. Grafiki i pakowanie przez Node z sharp w art_src/hd/tatry/pakuj.cjs. Jura, Mała Austria i źródło Wisły dopiero w VI.

Edge, klawiatura i emulacja telefonu w poziomie. Wejście przez menu i skok, skryptowy bieg do areny z nietykalnością i wyłączaniem wrogów, dwa skróty, wymuszona II faza i zwycięstwo, piąty dzwon, przeniesienie 789 popiołu z ustawionego finału IV. Bez pełnej rozgrywki, fizycznego telefonu, pada i oceny balansu. Autor zlecił scalenie V z main. Aktualny opis i dalsze plany w PRZEKAZANIE.md.

2026-12-13 — Lokalna gałąź codex/rysi-kat. W grze i kat.html jest Rysi Kat v7, 26 ruchów w 160 klatkach. Nowe menu i portret. L/V, Paruj lub przycisk pada po przytrzymaniu przechodzi z parowania do bloku od przodu. Opis w CZYTAJ.md. Źródła i odbudowa w art_src/hd/bohater/rys/v7/README.md. Wcześniejszy atlas 176 klatek zastąpiony.

Edge, klawiatura i emulacja poziomego telefonu. Sprawdzono start czterech rozdziałów, wszystkie klatki w podglądzie, atak, mocny cios, gardę i jej puszczenie. Kontrolowane trafienia z przodu, z tyłu, przełamanie, zagrożenie bez parowania i pociski. Bez pełnej kampanii, pada i fizycznego telefonu. 10 arkuszy PNG sprawdzonych pod kątem alfy i marginesów. Do oceny w ruchu, między pozami widać różnice w detalach topora i stroju. Bez publikacji.

2026-12-13 — Autor zatwierdził kierunek Kata z siwą brodą i poprosił o bardziej zaniedbaną. Obecny wzór kat_baza_v7.png w art_src/hd/bohater/rys/. Gotowe 160 klatek w v7/, z toporem malowanym w dłoni. Nie używać poprzedniego pakuj.cjs z nakładanym toporem.

2026-12-13 — Najnowszy wzór do oceny art_src/hd/bohater/rys/kat_baza_v6.png ma siwą brodę do kołnierza. Wariant v5 ma krótszą brodę. Bez zmian gry i animacji.

2026-12-13 — Wariant do oceny art_src/hd/bohater/rys/kat_baza_v4.png. Półmaska zakrywa nos, żuchwa jest bardziej kwadratowa. Bez zmian gry i animacji.

2026-12-13 — Wariant do oceny art_src/hd/bohater/rys/kat_baza_v3.png z krótką drewnianą półmaską, odsłoniętymi ustami i zarostem. Wzór v2 zachowany. Bez zmian gry i animacji.

2026-12-13 — Nowa baza do oceny w art_src/hd/bohater/rys/kat_baza_v2.png oraz tarcza_pieczec.png. Szare futro rysia, znak ze skroni na froncie tarczy. W animacjach topór musi zachowywać stały kształt i trafiać ostrzem zwróconym do przeciwnika. Autor zatrzymał poprzednią próbę z doklejanym toporem. Lokalny atlas i zmiany gry na codex/rysi-kat są odrzuconą próbą, nie publikować. Nowe wzory nie są podpięte do gry.

2026-12-13 — Gromnica (SL2D) — autor wybrał dla Kata długą maskę z ciemnego drewna pod czerwonym kapturem, częściowo ludzką, częściowo zwierzęcą, smutną, nieruchomą i niepokojącą. Bez hełmu i zachodniej zbroi płytowej. Motyw rysia, znak Welesa zamiast rozety. Stałe inspiracje dla świata gry to słowiański folklor, Bieszczady, Podkarpacie, Karpaty, Roztocze, Jura Krakowsko-Częstochowska i legendy świętokrzyskie. Nowy wzór do oceny w art_src/hd/bohater/rys/kat_maska.png. Poprzedni kat_weles.png z hełmem jest nieaktualny. Atlas gry bez zmian.

2026-12-13 — Autor wybrał karpacki kierunek Kata z motywem rysia i znakiem Welesa zamiast rozety. Wzór do oceny w art_src/hd/bohater/rys/kat_weles.png (1024×1536, alfa). W grze nadal działa poprzedni atlas. Nowy wygląd czeka na ocenę przed zmianą animacji.

2026-12-13 — Na main scalono panoramy i IV rozdział Czarne Połoniny (23cbc7a). Wersja WWW w katalogu głównym obejmuje cztery krainy. Strona poloniny.html otwiera IV rozdział z osobnym zapisem. Materiały robocze i zdjęcia autora nie są potrzebne do hostingu.

2026-12-13 — IV rozdział „Czarne Połoniny” na codex/czarne-poloniny. Wejście przez dzwon Leszego (#berdo w kampanii, #berdo-proba z próbnej Kniei), osobny zapis w poloniny.html. 900 pól, 9 odcinków, 6 kapliczek, 14 urn, 2 skróty, 3 zgromadzenia, 39 wrogów, Ostap, Czuhajster, wiatr i dwufazowa Pani Połonin. Po bossie szybowanie i czwarty dzwon. Księga dróg i Próby rozszerzone. Październikowe Bieszczady ze zdjęć autora, malowane źródła i pakuj.cjs (sharp) w art_src/hd/poloniny/. Lokalnie, bez publikacji.

Edge, klawiatura i emulacja telefonu w poziomie. Skrypt przeszedł szlak do dzwonu z nietykalnością przez wszystkie zgromadzenia. Osobno pokonał bossa w próbie bez nietykalności. Sprawdzono fazę II, powrót do menu, skok dotykiem, Księgę, przejście z Kniei po ustawieniu pokonanego Leszego, przeniesienie popiołu i darów, interakcje i oba skróty po przeniesieniu postaci. Bez pełnego ręcznego przejścia kampanii, fizycznego telefonu i pada. Do oceny balans.

2026-12-13 — Na lokalnej gałęzi codex/panoramy Żupa i Knieja korzystają z drawPanorama. Warzelnia i jezioro tworzą jeden pionowy obraz ze skalnym stropem. Trzy granice w Żupie i pięć w Kniei osłaniają malowane filary i drzewa. Warstwy Rozstajów mają wyrównany grunt bez kopiowania korony wierzby. Źródła i odbudowa pięciu plików pan_*.webp przez node art_src/hd/panoramy/pakuj.cjs z sharp. Bez zmian kolizji.

Edge bez błędów konsoli, klawiatura i skok dotykiem w emulacji poziomego telefonu. Sprawdzono próbki przewijania kamery przy łączeniach oraz ruch po przeniesieniu Kata w wybrane miejsca. Bez pełnego przejścia i fizycznego telefonu. Do oceny, bez publikacji.

2026-12-13 — „Droga Pokuty” scalona z main. Wersja WWW w katalogu głównym zawiera zmiany e35889a i e6f6875. Pliki gry są identyczne z przetestowaną wersją z gałęzi codex/droga-pokuty-relikwie.

2026-12-13 — „Droga Pokuty” na codex/droga-pokuty-relikwie. W głównej grze przy kapliczce działa dziewięć darów, trzy Echa krain z opowieściami i trzy nowe relikwie (łącznie siedem). Stałe zdolności z postępu kampanii obejmują drugi skok, unik w locie i łamanie korzeni w Echu Kniei. Powroty prowadzą do osobnych komnat. Zapis gifts, memories, mercyUsed. Źródła i pakuj.cjs w art_src/hd/echa/. Opis w CZYTAJ.md.

Edge na klawiaturze i w emulacji poziomego telefonu, z ustawionym postępem i popiołem. Sprawdzono blokady, zakup dziewięciu darów, przejście trzech komnat sterowane klawiaturą, odczyt po odświeżeniu, dotykowe menu, skok, unik i powrót z pauzy. Kontrolowane testy kosztów, obrażeń, kontry, Ostatniego płomienia i danych następnej krainy. Bez pełnej kampanii, fizycznego telefonu i pada. Zmiany lokalne, bez publikacji.


2026-12-13 — „Droga Pokuty”, pierwszy etap na lokalnej gałęzi codex/droga-pokuty-relikwie. Relikwie w pauzie i przy kapliczce, trzy miejsca. Pęknięty różaniec od początku, Ząb Strzygi, Łza Wdowy i Serce Leszego po bossach. Dostęp wynika z rozdziału i bossDead, save.equipped przechowuje wybór. W próbach wszystkie dostępne bez zapisu. Ikony w art_src/hd/relikwie/. Sprawdzono w Edge klawiaturę, emulację telefonu, trzy miejsca, zapis, starszą kampanię, przeniesienie wyboru dzwonami i cztery efekty w kontrolowanych starciach. Bez pełnego przejścia, fizycznego telefonu i pada. Do oceny, bez zmiany main.

2026-12-13 — Wersja WWW trzech rozdziałów jest w katalogu głównym. Zmiany gry wprowadzaj w głównych plikach index.html, game.js i assets/. Podglad-Gromnica-Zupa/ zostaje jako wcześniejsza kopia. Strony dodatkowe to proby.html, kat.html, szlak.html, zupa.html i knieja.html. Aktualny opis w CZYTAJ.md i README.md. Starsze wpisy o wersji wyłącznie w podfolderze są historyczne.

2026-12-13 — W Podglad-Gromnica-Zupa/ Kat ma 112 klatek. U, RB lub Mocny za 32 punkty wytrzymałości uruchamia egzekucję w zwarciu na ziemi. Próg 35% dla naziemnych wrogów poza uderzeniem, dla bossów 10% w II fazie podczas recover lub stun. Wyrok, Strzyga, Wdowa i Leszy w kat.html#egzekucje. Źródła w art_src/hd/bossowie/egzekucje.*. W Edge z ustawionymi stanami walk sprawdzono 4 finały, zwykłe U poza warunkami, brak sił, nagrody i zakończenie prób. Klawiatura i emulacja telefonu, bez pada, fizycznego telefonu i pełnego przejścia. Pakiet Gromnica-Egzekucje.zip do oceny.

2026-12-13 — Po animacjach dodano lokalne Próby bossów w Podglad-Gromnica-Zupa/proby.html. Parametr proba=1 uruchamia pełną walkę, proba=2 zaczyna od przemiany przy połowie PŻ. Kampania nie jest odczytywana ani zapisywana w tym trybie. W Edge sprawdzono 6 wejść na klawiaturze i w emulacji telefonu, atak, symulowane zakończenia i śmierć, ponowienie i wybór próby z pauzy. Bez pełnych walk od początku do końca, pada i fizycznego telefonu. Pakiet Gromnica-Proby.zip do oceny.

2026-12-13 — Dokończono animacje bossów w Podglad-Gromnica-Zupa/. Słona Wdowa i Leszy otrzymali po 16 klatek, łącznie ze Strzygą 64 nowe klatki. Odbicie Wdowy zapowiada ruch, sobowtór działa z opóźnieniem, Leszy odróżnia echo od prawdziwego bicia dzwonu. Źródła i wspólny skrypt w art_src/hd/bossowie/. Edge z przeniesieniem na areny, obie fazy, ataki i śmierć, klawiatura i emulacja dotyku. Bez zmiany balansu, bez testu fizycznego telefonu.

2026-12-13 — W Podglad-Gromnica-Zupa/ Strzyga dostała 32 nowe klatki HD, po 16 na każdą fazę, i trzy smugi pazurów. Dawne klatki pozostają przy przemianie i śmierci. Bez zmian balansu. Źródła i dusze.cjs w art_src/hd/rozstaje_wrogowie/. Edge z przeniesieniem na arenę, klawiatura i emulacja dotyku, sprawdzono zmianę fazy, cięcia, promienie i szarżę. Bez pełnego przejścia i fizycznego telefonu. Do oceny, następna propozycja to Słona Wdowa.

2026-12-13 — W trzech rozdziałach Podglad-Gromnica-Zupa/ działa Kat w kapturze. 96 klatek HD obejmuje 16 ruchów, w tym lądowanie, osobny mocny cios i kontrę lekkim atakiem po parowaniu. Bez zmian balansu. Podgląd w kat.html, źródła i pakuj.cjs w art_src/hd/bohater/ciezar_pokuty/. W Edge sprawdzono 96 klatek i mocny cios na klawiaturze i w emulacji dotyku. Bez testu fizycznego telefonu i pada. Lokalna wersja do oceny, gra w katalogu głównym bez zmian.

2026-12-13 — W Podglad-Gromnica-Zupa/ parowanie pocisku Błędnego Ognika lub Błądnika odsyła złotą kulę do konkretnego strzelca i gasi go jednym trafieniem. Kiedy złoty krąg otoczy kulę, stań przodem do pocisku i naciśnij L albo Paruj. Zachowano okno 0,2 s i koszt 8 wytrzymałości. W Edge sprawdzono oba rodzaje duchów klawiaturą i dotykiem w emulacji, starcia w Pogrzebie i Pustych kołyskach, nagrody 25 i 40 popiołu, parowanie tyłem, za wczesne i przy braku sił oraz zniknięcie celu podczas powrotu. Instrukcje w CZYTAJ.md i szlak.html, lokalny pakiet Gromnica-Odbicie.zip. Nie sprawdzono pada ani fizycznego telefonu. Następny etap po opinii autora to arkusze Kata w kapturze.

2026-12-13 — Autor zatwierdził Kata w kapturze z rozetą i dłonią osłaniającą gromnicę. Obowiązujący wzór do następnych arkuszy HD to `art_src/hd/bohater/ciezar_pokuty/kat_wzor.png`. Dotychczasowy atlas 40 klatek nadal działa w grze. Następny etap po ocenie zgromadzeń to 96 klatek Kata według nowego wzoru.

2026-12-13 — „Ciężar Pokuty”, etap 2 w Podglad-Gromnica-Zupa/. Zmieniono zachowania 11 rodzajów przeciwników i dodano 6 obowiązkowych zgromadzeń po 2 fale, łącznie 21 uczestników. Bariery z art_src/hd/zgromadzenia/. Rozstaje mają 30 wrogów, Żupa 21, Knieja 33 przy pierwszym przejściu. Oczyszczenia zapisuje save.gatherings osobno w każdej krainie, również po śmierci. W starszych zapisach spotkania za graczem są uznane za zaliczone. Szczegóły w CZYTAJ.md i szlak.html. Lokalny pakiet Gromnica-Zgromadzenia.zip.

Skrypt Edge przenosił gracza pod każde zgromadzenie osobno. Sprawdzono przejście sześciu walk bez nietykalności, odczyt zapisów po zwycięstwie, zamknięcie obu stron podczas skoków i uników, śmierć, cień i ponowne wejście, zachowania wrogów, trzy starsze zapisy, księgę dróg i mocne cięcie na emulowanym telefonie. Test granic korzystał z nietykalności. Pozostaje pełne przejście kampanii, pad, fizyczny telefon i ocena balansu przez autora. Zmiany lokalne, bez publikacji.

2026-12-13 — „Ciężar Pokuty”, etap 1 w Podglad-Gromnica-Zupa/. Wytrzymałość zastępuje wcześniejszą karę czasową za U i mały wskaźnik miecza. Wszystkie koszty, odnowa i „Pogłęb oddech” w CZYTAJ.md. Lokalne archiwum Gromnica-Ciezar-Pokuty.zip. W Edge sprawdzono klawiaturę, emulację telefonu, zużycie i odnowę, blokadę drogich ruchów, kapliczkę, zakup, zapis i odczyt starego zapisu, mapę, start I i II rozdziału. W skryptowej próbie na arenie Leszego spam U przegrał, a wariant z czterema kontrami wygrał z 65 PŻ. Do oceny na urządzeniu, na padzie i w pełnym przejściu. Następny etap po opinii autora obejmuje zachowania wrogów i zgromadzenia.

2026-12-13 — Autor dopuścił zmianę wyglądu Kata na mrocznego, budzącego lęk obrońcę. Wzór do oceny w art_src/hd/bohater/ciezar_pokuty/kat_wzor.png. Ciemny hełm pod czerwonym kapturem, rozeta, haft i dłoń chroniąca gromnicę. Gra zachowuje dotychczasowe 40 klatek. Trzeba uzgodnić wzór przed rysowaniem nowego zestawu.

2026-12-13 — Test balansu mocnego ciosu w Podglad-Gromnica-Zupa/. Zastępuje wcześniejsze wartości. U zadaje bazowo 30 obrażeń (45 w próbnej Kniei). Drugi cios z rzędu opóźnia powrót do gardy i unik o 0,32 s, od trzeciego o 0,64 s. Mały miecz znika po odzyskaniu sił, 0,9 s po pełnym ruchu. Krok podczas U zatrzymuje się przed bossem. Bez zmiany statystyk bossów, zwykłych ciosów i skoków. W Edge sprawdzono 4 kolejne ataki, szybkie cięcie i reset kary na klawiaturze i w emulacji dotyku. Po przeniesieniu na arenę Leszego (pole 647) skrypt U + obrót i podejście przed zmianą wygrał z 90 PŻ, po zmianie przegrał przy 355 PŻ Leszego. Wariant z parowaniem wygrał w dwóch próbach, z 11 i 65 PŻ. Sprawdzono też start i U w I i II rozdziale. Nie testowano całej drogi ani fizycznego pada i telefonu. Propozycje dotyczące wrogów i animacji nadal do omówienia.

2026-12-13 — Do omówienia, bez zmian rozgrywki. W teście Rozstajów samo D i jeden skok na uskok wystarczyły, żeby minąć dwóch pierwszych Popielników ze 100/100 PŻ. Pierwszy zaczął atak, gdy Kat był już za nim. Propozycja na pierwszą próbę to wcześniejsza pobudka i czytelna reakcja Popielnika na przeskok, bez globalnego kosztu skoków i zmian bossów. Autor chce również więcej animacji Kata, obu faz Strzygi, Słonej Wdowy i Leszego.

2026-12-13 — W trzech rozdziałach lokalnej gry Podglad-Gromnica-Zupa/ Kat ma smugi prowadzone po łukach, iskry i mocny cios na ziemi (U, Mocny, RB/R1). Zamach 0,4 s, bazowo 36 obrażeń. Można zakończyć nim serię po pierwszym albo drugim szybkim ciosie. Parowanie na padzie pozostało na LB/L1 i LT/L2. W Edge sprawdzono serię, mocny cios i dotyk w emulacji poziomego telefonu. W próbnej Kniei mocny cios po dwóch ulepszeniach zabrał przeciwnikowi 54 PŻ jeden raz. Do oceny balans, pad, dźwięk i prawdziwy telefon.

2026-12-13 — W Kniei podwójne, prześwitujące tła zastąpiły sąsiednie panoramy z łączeniami ukrytymi za malowanymi pniami. Rozstawiono drzewa pojedynczo i odsłonięto kapliczkę przy pierwszych kładkach. Nowe źródła brzezina.png, topiel.png i pnie.png w art_src/hd/knieja/gra/. Sprawdzono w Edge odcinek ze zrzutu autora, kolejne panoramy i arenę. Pakiet Gromnica-Ciecia-Knieja.zip jest lokalny. Bez zmian głównej gry i publikacji.

2026-12-13 — Autor zatwierdził realizację III rozdziału. Lokalna grywalna Knieja Zabłąkanych jest w Podglad-Gromnica-Zupa/knieja.html. Poprzedni wpis o samym koncepcie i dawne wstrzymanie nowej krainy są nieaktualne. Główna gra w katalogu głównym bez zmian. Księga dróg szlak.html obejmuje trzy rozdziały. Dzwon po Wdowie prowadzi z kampanii do #bor, z treningowej Żupy do #bor-proba. Wejście przez #knieja ma osobny zapis. Nowe malowane źródła w art_src/hd/knieja/gra/. Poziom ma 720 pól, 5 kapliczek, 10 urn, 2 skróty, 28 przeciwników i Leszego. Pakiet lokalny Gromnica-III-Gra.zip.

W Edge sprawdzono skryptem obie drogi do areny z nietykalnością, osobno walkę od pełnego zdrowia bossa bez nietykalności, fazy, parowanie i nagrodę, finał, oba skróty, zapis kapliczki po odświeżeniu i przeniesienie ulepszeń i popiołu z końca Żupy. Sprawdzono start I i II, Księgę dróg, atak, skok i modlitwę w emulacji telefonu. Pozostaje ocena autora, balans, audio i test na urządzeniu. Nie publikowano.

2026-12-12 — Propozycja III rozdziału „Knieja Zabłąkanych” w art_src/hd/knieja/index.html. Osobny interaktywny koncept z trzema ilustracjami i siedmioma miejscami. Po Żupie wyciąg prowadzi do lasu, szlak rozdziela się na barcie i topiel, w finale Leszy niesie dzwon. Sprawdzono nawigację w Edge i emulacji telefonu. Do oceny, bez wdrożenia do gry.

2026-12-12 — W lokalnym Podglad-Gromnica-Zupa 10 Popielników klęczy na suchym trakcie. Trzy Utopce pozostały nad Czarną Wodą (120, 146, 174), ich kryjówki zdradzają kręgi. Źródło art_src/hd/rozstaje_wrogowie/popielnik.png. Uaktualniono szlak.html. W Edge sprawdzono pobudkę, walkę, śmierć i nagrodę 30 popiołu, wynurzenie Utopca oraz pierwsze spotkanie w emulacji telefonu. Lokalny pakiet Gromnica-Popielnik.zip do oceny.

2026-12-12 — W Podglad-Gromnica-Zupa delikatnie odświeżono podłoże Rozstajów. Źródło art_src/hd/rozstaje_grunt/grunt.png zawiera korzenie, płyty i popiół. Zmieniono też skalę i jasność kamieni oraz gęstość trawy bez zmian w kolizjach. Sprawdzono siedem miejsc w Edge i dwa w emulacji telefonu. Lokalny pakiet Gromnica-Rozstaje-Grunt.zip do oceny.

2026-12-12 — Rozstaje w Podglad-Gromnica-Zupa mają teraz 29 kładek w trzech malowanych wariantach (omszały dąb, rozeta z dzwonkiem, zwęglone drewno). Źródło art_src/hd/rozstaje_pomosty/pomosty.png. W Edge sprawdzono pięć odcinków, skok z lądowaniem nad kolcami oraz dwa widoki w emulacji telefonu. Bez zmian kolizji. Lokalny pakiet Gromnica-Rozstaje-Pomosty.zip do oceny.

2026-12-12 — Żupa Łez w Podglad-Gromnica-Zupa ma trzy malowane warianty pomostów i pięć wywiewów z maską, ostrzeżeniem i animowaną parą. Źródła w art_src/hd/zupa_pomosty. W Edge sprawdzono skok i lądowanie, trafienie za 14 PŻ, widok przy jeziorze i w emulacji telefonu. Bez zmian geometrii i czasu obrażeń. Lokalny pakiet Gromnica-Zupa-Pomosty.zip do oceny.

2026-12-12 — Autor zaakceptował rozetę Kata. W lokalnym podglądzie Podglad-Gromnica-Zupa podmieniono 37 klatek Rozstajów w assets/sprites.webp (Utopiec, Bies, Błędny Ognik, obie fazy Strzygi). Źródła i skrypt pakowania są w art_src/hd/rozstaje_wrogowie. Poza tymi klatkami widoczne piksele atlasu pozostały identyczne. Sprawdzono spotkania w Edge oraz obie fazy bossa w emulacji telefonu. Bez zmian mechaniki i głównej gry. Wersja lokalna do oceny autora.

- 12.12.2026 autor zlecił usunięcie korony cierniowej i zastąpienie jej słowiańskim motywem. W obu rozdziałach lokalnego prototypu `Podglad-Gromnica-Zupa/` Kat nosi teraz mosiężną, sześciopłatkową rozetę na skroni i zapinkę płaszcza z tym samym motywem. Podgląd 40 klatek jest w `kat.html`, a źródła i instrukcja składania atlasu w `art_src/hd/bohater/rozeta/`. Wariant czeka na ocenę autora. Do czasu oceny zachowaj poprzednie materiały i atlas odniesienia. Starsze wskazówki o dodawaniu cierni nie dotyczą nowej wersji. Główna gra w katalogu głównym pozostaje bez zmian.

- 12.12.2026 autor zaakceptował długie Rozstaje i zlecił dalszą pracę nad Żupą Łez. Wcześniejsze wstrzymanie nowej krainy, wrogów i bossa jest nieaktualne dla tego prototypu. W `Podglad-Gromnica-Zupa/` jest samodzielna wersja lokalna do oceny. `index.html` uruchamia kampanię z przejściem po dzwonie Strzygi, `zupa.html` otwiera drugą krainę z osobnym zapisem, a `szlak.html` zawiera mapę i bestiariusz. Pliki w katalogu głównym gry pozostają bez zmian. Nie publikowano.
- Żupa ma dwie drogi do kraty, 5 kapliczek, 8 urn, 16 przeciwników i Słoną Wdowę. W Edge sprawdzono przejście tras z nietykalnością, zapis mechanizmów, przejście między rozdziałami, dwie fazy bossa i zakończenie z pomocą narzędzi testowych oraz dotyk w emulacji. Pozostaje ocena autora, balans walki i prawdziwy telefon.

- 12.12.2026 przygotowano osobny grywalny podgląd interfejsu na bazie `5813431`. Zmiany HUD, menu tytułowego, pauzy, kapliczki, mapy i dotyku czekają na ocenę autora. Materiały i opis wdrożenia w `art_src/hd/ui/`. Główny `game.js` nadal korzysta z dotychczasowego interfejsu.

- 12.12.2026 przygotowano lokalnie malowane źródła pakietów 2 i 3 w `art_src/hd/rekwizyty/` i `art_src/hd/mamuna/`. Obie kapliczki mają identyczny kanał alfa. Arkusz Mamuny zachowuje wysokość każdej ze starych póz i linię podłoża na 460 px w komórce 384×512. Rekwizyty są już w grze: składa je `tools/build_hd.py`, kapliczka ma 92, a dzwon 112 jednostek wysokości (bohater 56). Mamuna czeka na podpięcie.

**Kierunek od 12.12.2026: 2D HD, malowane, bez widocznych pikseli** (decyzja autora). Nowe grafiki zlecamy według `art_src/ZLECENIE_HD.md`, nie według starego `art_src/ZLECENIE.md`.
- Próbka HD jest w grze: `assets/hd/`, komenda `python tools/build_hd.py <folder assets z NightBrand>`. Podłoże maluje `paintStrip`, tło `drawBackgroundHD`. Gdy któregoś pliku brakuje, gra wraca do wersji pikselowej.
- 12.12.2026 zatwierdzono wzór i wdrożono cztery malowane warstwy Rozstajów. Źródła w art_src/hd/tlo1/, odbudowa przez python tools/build_tlo_hd.py (Pillow). Edge bez błędów konsoli, sprawdzono ruch klawiaturą i skok na emulowanym telefonie w poziomie.
- Bohater HD jest w grze: arkusze autora `art_src/hd/bohater/bohater_A..E.png`, budowa `python tools/build_hero_hd.py` (Pillow, numpy), wynik `assets/hd/bohater.webp`. Brakuje tylko arkusza F (atak wirowy). Prompty: `art_src/hd/bohater/ARKUSZE.md` i `art_src/ZLECENIE_HD.md`.

**Zatwierdzony wygląd bohatera (12.12.2026)** — Kat Pokutnik z żelaznym wieńcem cierniowym i jedną gromnicą w lampionie przy pasie. Do każdego pikselowego arkusza A–E dołącz jako wzorzec 1:1 `art_src/bohater/pokutnik_ciernie.png`. Skalę i paletę sprite’a sprawdzaj z `art_src/bohater/pokutnik_ciernie_56.png`. Szczegóły w `PRZEKAZANIE.md`.

Arkusze `art_src/bohater/bohater_A.png` – `bohater_E.png` przygotowano lokalnie do oceny. Sprawdzono 40 klatek, siatkę 4×2, twardą alfę i linię podłoża na 460 px w komórce. Pierwsza klatka A odpowiada piksel w piksel wzorcowi 56 px po wyrównaniu pozycji. Od 12.12.2026 są w grze.

**Zrobione:**
- grywalna pierwsza kraina: kapliczki, ulepszenia, cień z popiołem, wrogowie, boss Strzyga z dwiema fazami, zakończenie;
- tło Rozstajów Popiołów z ChatGPT (pakiet 1);
- podłoże rysowane w kodzie (`paintGround`): trawa, ziemia z kamieniami, skała na urwisku, popiół u Strzygi; droga niżej w kadrze;
- nowy interfejs: czcionki Jacquard 24, Grenze Gotisch i Grenze, ramki pasków i okien z NightBrand, ikony gromnicy i urny z pakietu 2;
- nowy bohater, Kat Pokutnik (`assets/bohater.png`); rycerz z NightBrand został jako zapas;
- wrogowie na sprite'ach NightBrand;
- muzyka (tytuł, eksploracja, boss) i dźwięki NightBrand;
- sterowanie dotykiem na telefon;
- mapa krainy (`drawMap`, Tab albo menu pauzy) i podróż między rozpalonymi kapliczkami (`travel`, menu kapliczki); odkryty teren pamięta `save.far`;
- zlecenie grafik dla ChatGPT (`art_src/ZLECENIE.md`).

**Czeka na autora:**
- opinia o dźwiękach i muzyce (głośność, dobór utworów; z NightBrand można wziąć inne utwory: c2–c6);
- test na prawdziwym telefonie;
- opinia o nowej skali postaci (niżej) i o trudności walki.

**Skala postaci (12.12.2026), wysokość rysunku / obszar trafienia:** bohater 56 / 12×50, utopiec 50 / 18×44, bies 68 / 36×60, ognik 28 / 14×14, Strzyga 94 / 32×84, druga faza 62 / 62×46. Rysunek ustawia `h` w `tools/build_sprites.py`, obszary trafień `ETYPES` i `PH` w `game.js`. Nowych wrogów skaluj względem bohatera (56).

**Następne kroki** (w tej kolejności, każdy dopiero po akceptacji poprzedniego):
1. Atak wirowy bohatera jako umiejętność specjalna, ładowana trafieniami. Potrzebny arkusz F.
2. Test Mamuny z `art_src/hd/mamuna/` (pakiet 3).

**Wstrzymane** (autor na razie nie chce): nowa kraina, nowi wrogowie i nowy boss.
