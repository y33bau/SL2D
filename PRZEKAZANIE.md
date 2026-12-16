# Gromnica — przekazanie

**Stan 16.12.2026:** wszystko jest na gałęzi `codex/final` i na GitHubie w `main`. Gałąź `claude/sl2d-setup-fa326d` jest już scalona. Plan dalszych prac jest w `zlecenia/08_PO_AUDYCIE.md`, zasady i technika w `AGENTS.md`. Niżej starsze przekazania z 15.12.2026, częściowo nieaktualne.

## Przekazanie 15.12.2026

## Gdzie jest praca

- Gałąź `claude/sl2d-setup-fa326d` w worktree `.claude/worktrees/sl2d-setup-fa326d`.
- Na GitHubie (`main` i `codex/final`) jest wszystko do **03f515a** włącznie, czyli efekty bossów.
- **Tylko lokalnie**, jeszcze nie wysłane: c2234ca (zlecenie teł), 86c6425 (usunięcie warstwy z przodu) i ten plik z obrazami Kniei. Wysyłaj tylko na wyraźne „tak” autora, jak dotąd na `main` i `codex/final`.

## Co zrobiono 15.12.2026

1. **Ciężar walki** (67c8d23): obiekt `fx` w game.js odpowiada za uderzenie kamery, spowolnienie, fale, kurz i powidoki.
2. **Poprawki z uwag autora** (8650d15, 3319ed0):
   - drzewa i blokady stoją na równym gruncie;
   - wróg nie podchodzi pod krawędź, z której nie dosięgnie Kata (`keepOut()`);
   - Ostap stoi na równym gruncie, wywiewy w Żupie mają rury, śnieg w górach nie pada w pionowych rzędach.
3. **Efekty bossów z Gemini** (54ddeb8, 03f515a):
   - arkusze są w `art_src/efekty/*.jpg`, tnie je `python tools/build_efekty.py` do `assets/efekty/*.webp`;
   - w game.js efekty opisuje tablica `FX_RECTS`, a rysuje funkcja `vfx(arkusz, numer, x, y, szer, kier, siła, odsłonięcie)`;
   - wpięte u wszystkich 9 bossów;
   - arkusze `otoczenie` i `swiatla` są pocięte, ale **niepodpięte**.
   - Nie sprawdzono po tej zmianie: układu telefonu i walk automatu. Autor sprawdza sam.
4. **Warstwa z przodu** (dfa6451): gałęzie i trawy przed Katem. **Autor ją odrzucił** i usunięto ją z gry (86c6425). Arkusze zostały w `art_src/warstwy_przod/`, a skrypt w `tools/build_warstwy.py`. Nie wracaj do tego bez prośby autora.

## Tła: o co chodzi autorowi (najważniejsze)

Autor chce, żeby **każda kraina miała dolinę w kilku pasach za Katem, jak Rozstaje (I rozdział)**. Nie chodzi o rzeczy przed Katem.

### Jak działa tło w Rozstajach

Kod jest w `drawBackgroundHD()` w game.js (ok. linii 2242).
- Pod spodem leży niebo `tlo_niebo`.
- Na nim są trzy przezroczyste pasy 1536×1024, każdy zapętlony w poziomie i każdy przesuwany z inną prędkością (`layer(obraz, wysokość 320, góra, prędkość, przesunięcie)`):

| Pas | Prędkość | Góra | Wysokość |
| --- | --- | --- | --- |
| `tlo_daleko` | 0,10 | −46 | 320 |
| `tlo_srodek` | 0,27 | −56 | 320 |
| `tlo_blisko` | 0,474 | −40 | 320 |

- Źródła są w `art_src/hd/tlo1/`, a pakuje je `python tools/build_tlo_hd.py`.
- Linie gruntu w źródłach: daleko ok. 58%, środek 67%, blisko 79% wysokości.

### Jak jest w innych krainach

Każdy odcinek krainy ma jeden malowany obraz (panoramę), który przesuwa się jako całość. Za tła odpowiadają:
- Knieja: `forestBackdrop()`;
- Żupa: `paintMine()`;
- Połoniny: `highBackdrop()`;
- Jura i Pieniny: `trailBackdrop()`;
- Tatry: `tatryBackdrop()`;
- Źródło Wisły: `sourceBackdrop()`.

Wspólne funkcje rysowania to `drawPanorama()` i `roadPanorama()`. Wszystko wywołuje `drawRegion()` (ok. linii 7672). Panoramy są ważne fabularnie (konkretne miejsca), więc **zostają jako daleki plan**.

### Plan zatwierdzony z autorem

- Każda z 7 krain dostaje **dwa nowe pasy: środkowy i bliski**, wzorowane na `tlo_srodek` i `tlo_blisko`. Krainy: Knieja, Żupa, Połoniny, Jura, Pieniny, Tatry, Źródło. Łańcut nie, bo to zamknięte komnaty.
- Pasy rysujemy w `drawRegion()` po panoramie krainy, a przed `drawLevelHD()`. Najlepiej po pasie mgły („fog band”), tak samo jak `layer()` w Rozstajach: zapętlone, z prędkością około 0,27 i 0,474, z lekkim ruchem w pionie za kamerą (`cy`).
- Zlecenie z promptami jest w `art_src/ZLECENIE_WARSTWY_TLA.md`. Zrzuty wzorcowe do dołączania w czacie są w `art_src/warstwy_tla/wzory/<kraina>.jpg`.
- Autor generuje obrazy w **Nano Banana** (Gemini), bo daje lepsze wyniki. Ocenił je pozytywnie.

### Gotowe obrazy: Knieja

Pliki `art_src/warstwy_tla/knieja_srodek.png` i `knieja_blisko.png` mają 2000×1333 i prawdziwą przezroczystość. Lewa i prawa krawędź to grunt na tej samej wysokości, więc obraz się zapętla.
- Grunt środkowego pasa zaczyna się na 71% wysokości, bliskiego na 77%. Uwzględnij to przy ustawianiu w pionie.
- Pas środkowy jest jaśniejszy i bardziej zielony niż panorama Kniei. Trzeba go ściemnić i zamglić w skrypcie, jak dalsze pasy w Rozstajach.
- Szarą mgiełkę między pniami (półprzezroczyste piksele) trzeba zabarwić na kolor lasu.
- Pas bliski jest już ciemny i dobry.

### Następny krok

1. Napisz skrypt pakujący, np. `tools/build_warstwy_tla.py`. Ma przyciemnić i zabarwić obrazy, pomniejszyć je i zapisać `assets/warstwy_tla/<kraina>_srodek.webp` oraz `_blisko.webp`. Obrazy wczytuj tylko w danej krainie.
2. Wepnij oba pasy w Kniei.
3. Zrób zrzuty w kilku miejscach Kniei: 960×540 oraz emulacja dotyku 844×390, w której W rośnie do 640.
4. Pokaż autorowi i poczekaj na ocenę. Dopiero potem kolejne krainy, po jednej.

---

# Gromnica — przekazanie 13.12.2026 (starsze)

**Najnowsze (14.12.2026):** kolejność prac do końca gry jest w [zlecenia/00_START.md](zlecenia/00_START.md). Zacznij od tego pliku. Dalszy tekst opisuje wcześniejsze etapy.

Na main scalono VI rozdział „Głos spod wody” (a292146) i zatwierdzonych przeciwników (055c0ee) — Babią Jędzę, Skazańca i Wiślanicę. Otwórz zrodlo.html albo kontynuuj kampanię po piątym dzwonie. Szczegóły w AGENTS.md i CZYTAJ.md. Opis pięciu rozdziałów i plany poniżej dotyczą wcześniejszego main.

Pracuj w repo [y33bau/SL2D](https://github.com/y33bau/SL2D) na podstawie `main`. Gra WWW jest w katalogu głównym. Przeczytaj bieżący „Stan prac” w AGENTS.md, README.md i CZYTAJ.md. Sprawdź gałąź i lokalne zmiany przed pobraniem aktualizacji. Zachowaj nieśledzone szkice i stare podglądy poza publikacją.

## Dla Codexa: zmiany Claude z 13.12.2026

Na main są poprawki zrobione po twoim nowym menu (73177ee). Zanim zaczniesz, pobierz main i załóż nową gałąź od origin/main, bo game.js bardzo się zmienił. Szczegóły i zakres testów są w AGENTS.md, w najnowszych wpisach.

- 0ebeda1: gra wypełnia cały ekran telefonu. Szerokość widoku to W (480–640), w kodzie świata nie wpisuj na stałe 240 ani 480.
- 8b409a4: bieg, hamowanie i nawrót Kata. Po pakuj.cjs z v7 uruchom raz popraw.py.
- 045fe10: ostrzejszy obraz na monitorach 4K.
- 7679947: ostrzejsze tła w assets/tla/, osobno dla komputera i telefonu. Program Real-ESRGAN był tylko w folderze tymczasowym, nie ma go w repo.
- „Odchudź grę”: obraz rysuje się raz na krok gry, stary rycerz usunięty z assets/sprites.webp, obrazy wczytują się tylko w krainach, które ich używają.

Zasady, które z tego wynikają:

1. Podmieniasz tło? Uruchom python tools/build_tla.py <folder z Real-ESRGAN> <nazwa>. Inaczej gra pokaże starą wersję. Nowe tło wczytuj przez painting(), a wycinki z niego przeliczaj przez zoomOf().
2. Podmieniasz PNG z listy w tools/build_lekkie.py? Uruchom python tools/build_lekkie.py. Nowy duży PNG dopisz do listy i wczytuj przez slim().
3. Nowe obrazy wczytuj tylko w krainie, która ich używa (warunki SALT, WOOD, HIGH, TATRY, SOURCE). Arkusz assets/sprites.webp wczytuje się tylko w Rozstajach i Kniei.
4. Nie twórz na starcie płócien wielkości całego poziomu. Błysk po trafieniu rysuj przez whiten(), a nie przez białą kopię arkusza.
5. Ruch i efekty licz w step(), nie w render(). render() działa najwyżej raz na krok gry.
6. Nowe tło maluj jako jeden widok na jeden obraz, w największej dostępnej rozdzielczości.

Do sprawdzenia zostały: pełne walki z bossami, komnaty Echa, pad i prawdziwy telefon. Stara kopia gry i nieużywane grafiki są usunięte, w razie potrzeby są w historii gita przy 1e0b3db. Nie twórz nowych kopii gry w repo.

## Aktualna gra

- Pięć rozdziałów. Po Czarnych Połoninach czwarty dzwon prowadzi na Podhale. W Tatrach droga wiedzie przez Dolinę Kościeliską, Nosal, Dolinę i Halę Gąsienicową, Zawrat oraz Morskie Oko na Rysy. Opętany Gazda strzeże piątego dzwonu. Zmiany gry w dc362f8 i 9a2799f.
- [tatry.html](tatry.html) otwiera V z osobnym zapisem. Kampania używa #turnie, przejście z próbnego IV używa #turnie-proba. Źródła HD i pakuj.cjs są w art_src/hd/tatry/. Zachowaj pojedyncze panoramy z przejściem we mgle.
- Obowiązuje Rysi Kat v7 z commitu 222926d. Ma szare futro rysia, drewnianą maskę, siwą brodę, topór i tarczę. 160 klatek, 26 ruchów. [Instrukcja atlasu](art_src/hd/bohater/rys/v7/README.md).
- Autor zlecił wysłanie V na main. Stan GitHub potwierdzaj przez git ls-remote origin refs/heads/main. Adres hostingu WWW nie został potwierdzony.
- Do sprawdzenia pozostają pełne przejście i balans, fizyczny telefon i pad. Księga dróg i Próby bossów obejmują I–IV. Szczegóły testów w AGENTS.md.

## Dalszy kierunek

Autor zostawia Jurę Krakowsko-Częstochowską, Małą Austrię i mistyczne źródło Wisły na VI rozdział. Tam Kat ma poznać odpowiedzi dotyczące swojej przeszłości. VI pozostaje pomysłem. Przed rozpoczęciem sprawdź najnowsze polecenie autora.

## Archiwum wcześniejszej wersji

Poniższe zapiski dokumentują dawny prototyp. Instrukcje inicjalizacji repozytorium i dawny wzór bohatera są nieaktualne.

Dla agenta, który przejmuje projekt, najlepiej w sesji lokalnej na komputerze autora. Przeczytaj też `AGENTS.md`: tam jest opis gry, zasady pracy i stan prac.

## Najważniejsze na start

- **Folder roboczy:** `C:\Users\Admin\Desktop\A D R I A N\projekt 2D`
- **Repo:** https://github.com/y33bau/SL2D, gałąź `main`. Wszystko z poprzedniej sesji jest tam wypchnięte.
- **Grafiki z ChatGPT są już w repo** (`art_src/`). Tło i bohater są w grze. Kapliczka, dzwon i Mamuna czekają na podpięcie.
- Folder może nie być jeszcze repozytorium git. Nie kasuj i nie nadpisuj niczego, co tam jest. Bezpieczna kolejność:
  ```
  git init
  git remote add origin https://github.com/y33bau/SL2D
  git fetch origin
  git checkout -b main --track origin/main
  ```
  Jeśli `checkout` zgłosi konflikt z istniejącymi plikami, przenieś je najpierw do `art_src/_przychodzace/` i dopiero potem zrób checkout.
- Do obróbki grafik potrzebny jest Python z Pillow (`pip install pillow`).
- **Autor nie chce klikać ani dodawać plików ręcznie.** Agent ma sam znaleźć grafiki w folderze, posortować je i wrzucić do repo.

## Zadanie 1: przegląd i podpięcie tła (pakiet 1): zrobione 12.12.2026

Opis zostaje jako wzór dla kolejnych krain.

1. **Znajdź PNG w folderze roboczym.** Sortuj według zlecenia `art_src/ZLECENIE.md`:
   - `art_src/tlo1/`: `niebo.png`, `daleko.png`, `srodek.png`, `blisko.png`;
   - `art_src/rekwizyty/`: kapliczka, dzwon, ikony;
   - `art_src/mamuna/`: wróg testowy;
   - `art_src/bohater/`: zatwierdzony Kat Pokutnik i wcześniejsze szkice. Obowiązujące pliki wskazano w zadaniu 2.

   Nazwy plików od autora mogą być inne niż w zleceniu. Rozpoznaj je po zawartości.
2. **Oceń każdy obraz według zlecenia.** Sprawdź:
   - czy piksele są ostre i równej wielkości;
   - czy kolory trzymają paletę;
   - czy tło jest czyste (przezroczyste albo magenta #FF00FF);
   - czy linia ziemi jest na właściwej wysokości (daleko ok. 60%, środek ok. 67%, blisko ok. 79% od góry);
   - czy warstwy nie są za jasne;
   - czy nie ma napisów.

   Krótko zgłoś autorowi, co jest do poprawki, i daj gotową poprawkę po angielsku do wklejenia w ChatGPT („Same image, but …”).
3. **Obróbka:**
   - Przytnij obraz i zrób alfę 0/1: progowanie, bez półprzezroczystej obwódki. Magentę wytnij jako przezroczystość.
   - Zmniejsz obraz najbliższym sąsiadem do skali gry. Ekran logiczny ma 480×270 i pokazuje całą wysokość warstwy, a jeden piksel sztuki to około 4 px obrazu 1536×1024.
   - Wyrównaj krawędzie warstw, żeby zapętlały się w poziomie.
   - Zapisz wynik do `assets/` (np. `assets/tlo1_*.png`). Surowe pliki zostają w `art_src/`.
4. **Podpięcie w `game.js`:**
   - Niebo to `buildSky()`. Teraz jest gradient z zaćmionym słońcem, ma zostać zastąpiony obrazem.
   - Warstwy to tablica `layers` (`buildLayer(f, seed, draw)`). Współczynniki ruchu: 0.08 (daleko), 0.22 (środek), 0.42 (blisko). Rysowanie jest w `render()`: `for (const L of layers) g.drawImage(L.c, …)`.
   - Obrazy warstw muszą się powtarzać w poziomie, bo poziom ma 220 × 16 px = 3520 px.
   - Zostaw obecne rysowanie w kodzie jako zapas, gdy obraz się nie wczyta. Gra działa też z `file://`.
5. **Test:** uruchom `python -m http.server` i wejdź na `localhost:8000`. Sprawdź tytuł, początek poziomu i bossa. Konsola musi być bez błędów, a dotyk na telefonie (w poziomie) nie może być zepsuty.
6. **Pokaż autorowi zrzuty i poczekaj na opinię.** Dopiero potem zrób commit na `main`, z opisem po polsku.

## Zadanie 2: Kat Pokutnik, zatwierdzony wzorzec 1:1: w grze od 12.12.2026

- **Decyzja autora z 12.12.2026.** Do każdego arkusza dołącz [finalny model](art_src/bohater/pokutnik_ciernie.png) jako referencję obrazu. [Wersja 56 px](art_src/bohater/pokutnik_ciernie_56.png) wyznacza skalę i paletę. Zachowaj oba oryginały. Pomiń wcześniejsze zestawienia trzech wariantów.
- **Stałe cechy we wszystkich klatkach.** Zamknięty hełm z wąską szczeliną, niski wieniec z kutych cierni i zacieki wosku. Hełm bez świec. Jedna gromnica w żelaznym lampionie przy pasie, obok osobny dzwonek na łańcuchu. Zachowaj proporcje, układ ciężkich płyt i naramienników, czerwony kaptur i poszarpany płaszcz, poplamioną szatę z krzyżem, sznur oraz szeroki miecz o płaskim końcu z czerwonym oplotem. Zmieniaj wyłącznie pozę i ruch elementów wynikający z animacji.
- **Arkusze** `art_src/bohater/bohater_A.png` … `bohater_E.png` mają 1536×1024 px, układ 4×2 i komórki 384×512 px. Profil w prawo, linia podłoża na 460 px od góry komórki, wysokość stojącej postaci 56 pikseli sztuki (224 px), siatka 4×4 px, przezroczystość 0/255 bez poświaty. Porównuj klatki z oryginałem w tej samej skali.
- **Zawartość arkuszy:**
  - A: idle i bieg;
  - B: ataki 1 i 2;
  - C: atak 3 i atak w powietrzu;
  - D: unik, skok, spadanie i parowanie;
  - E: obrażenia, leczenie na kolanach i śmierć.
- **W grze:** `python tools/build_hero.py` składa arkusze w `assets/bohater.png`. Klatki opisuje `HERO`, a stany mapuje `spriteHero()` w `game.js`. Skala 1:1, czyli 56 px wzrostu, a hitbox gracza to nadal 12×30. Rycerz z NightBrand został w atlasie jako zapas.

## Co czeka na autora

- opinia o dźwiękach i muzyce;
- test sterowania dotykiem na prawdziwym telefonie.

Kolejne kroki są w Stanie prac w `AGENTS.md`. Każdy krok dopiero po akceptacji poprzedniego.

## Uwagi o współpracy

- Pisz po polsku, krótko, bez technicznego żargonu. Działaj sam, bez odsyłania autora do terminala czy ustawień, chyba że naprawdę nie ma innej drogi.
- Autor jest zmęczony problemami z dostępem do plików. Nie każ mu niczego przeciągać ani wrzucać. Pliki są w folderze roboczym, weź je stamtąd.
