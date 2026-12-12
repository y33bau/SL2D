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
- **Bohater:** `assets/bohater.png`, budowany z `art_src/bohater/bohater_A..E.png` komendą `python tools/build_hero.py`. Klatki opisuje `HERO`, a stany mapuje `spriteHero()` w `game.js`.
- **Interfejs:** `assets/ui.png` i `assets/ui_ramki.png`, komenda `python tools/build_ui.py <folder assets z NightBrand>`. Czcionki i ich licencja są w `assets/fonts/`.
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
