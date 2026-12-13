# Gromnica — przekazanie 13.12.2026

Aktualizacja lokalna na codex/rozdzial-vi. Autor zatwierdził profil trasy i zlecił grywalny VI rozdział. „Głos spod wody” jest w zrodlo.html oraz w kampanii po piątym dzwonie. Szczegóły w najnowszym wpisie AGENTS.md i CZYTAJ.md. Opis pięciu rozdziałów i plany poniżej dotyczą wcześniejszego main. Bez scalenia i publikacji.

Pracuj w repo [y33bau/SL2D](https://github.com/y33bau/SL2D) na podstawie `main`. Gra WWW jest w katalogu głównym. Przeczytaj bieżący „Stan prac” w AGENTS.md, README.md i CZYTAJ.md. Sprawdź gałąź i lokalne zmiany przed pobraniem aktualizacji. Zachowaj nieśledzone szkice i stare podglądy poza publikacją.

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
