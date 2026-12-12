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
| Zlecenie grafik dla ChatGPT | `art_src/ZLECENIE.md` |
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
- **Tło:** niebo i 3 warstwy z efektem głębi (parallax) są na razie rysowane w kodzie (`buildSky`, `layers` w `game.js`). Docelowo zastąpią je grafiki z `art_src/tlo1/`.
- **Sprite'y:** atlas `assets/sprites.webp` i `assets/sprites.js` budowane z arkuszy NightBrand. Komenda: `python3 tools/build_sprites.py /ścieżka/do/wyprawa`.
- **Dźwięki i muzyka:** `assets/audio/`, kopiowane z NightBrand. Komenda: `python3 tools/copy_audio.py /ścieżka/do/wyprawa`.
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

**Zrobione:**
- grywalna pierwsza kraina: kapliczki, ulepszenia, cień z popiołem, wrogowie, boss Strzyga z dwiema fazami, zakończenie;
- rycerz i wrogowie na sprite'ach NightBrand;
- muzyka (tytuł, eksploracja, boss) i dźwięki NightBrand;
- sterowanie dotykiem na telefon;
- zlecenie grafik dla ChatGPT (`art_src/ZLECENIE.md`).

**Czeka na autora:**
- opinia o dźwiękach i muzyce (głośność, dobór utworów; z NightBrand można wziąć inne utwory: c2–c6);
- test na prawdziwym telefonie;
- grafiki z ChatGPT, pakiet 1: tło Rozstajów Popiołów (`art_src/tlo1/`).

**Następne kroki** (w tej kolejności, każdy dopiero po akceptacji poprzedniego):
1. Podpięcie tła z ChatGPT (pakiet 1).
2. Atak wirowy rycerza (`knight_whirl` z NightBrand) jako umiejętność specjalna, ładowana trafieniami.
3. Mapa i szybka podróż między kapliczkami.
4. Kapliczka i przedmioty z ChatGPT (pakiet 2), test wroga Mamuny (pakiet 3).

**Wstrzymane** (autor na razie nie chce): nowa kraina, nowi wrogowie i nowy boss.
