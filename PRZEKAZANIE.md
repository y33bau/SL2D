# Przekazanie pracy: Gromnica

Dla agenta, który przejmuje projekt, najlepiej w sesji lokalnej na komputerze autora. Przeczytaj też `AGENTS.md`: tam jest opis gry, zasady pracy i stan prac.

## Najważniejsze na start

- **Folder roboczy:** `C:\Users\Admin\Desktop\A D R I A N\projekt 2D`
- **Repo:** https://github.com/y33bau/SL2D, gałąź `main`. Wszystko z poprzedniej sesji jest tam wypchnięte.
- **Grafiki z ChatGPT już leżą w folderze roboczym**, ale nie ma ich w repo. Poprzednia sesja działała w chmurze i nie miała dostępu do dysku autora. To pierwsza rzecz do zrobienia.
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

## Zadanie 1: przegląd i podpięcie tła (pakiet 1)

1. **Znajdź PNG w folderze roboczym.** Sortuj według zlecenia `art_src/ZLECENIE.md`:
   - `art_src/tlo1/`: `niebo.png`, `daleko.png`, `srodek.png`, `blisko.png`;
   - `art_src/rekwizyty/`: kapliczka, dzwon, ikony;
   - `art_src/mamuna/`: wróg testowy;
   - `art_src/bohater/`: nowy bohater, autor właśnie nad nim pracuje.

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

## Zadanie 2: nowy bohater (gdy autor dostarczy grafiki)

- **Koncepcja:** „Kat Pokutnik”. Hełm z koroną płonących gromnic, ogromny miecz katowski z płaskim czubkiem, czerwony podarty płaszcz, łańcuch z dzwonkiem przy pasie. Prompty są w historii z autorem. Docelowe pliki to `art_src/bohater/bohater_A.png` … `bohater_E.png`: arkusze 4×2, komórki 384×512, postać patrzy w prawo, stopy na 90% wysokości komórki.
- **Zawartość arkuszy:**
  - A: idle i bieg;
  - B: ataki 1 i 2;
  - C: atak 3 i atak w powietrzu;
  - D: unik, skok, spadanie i parowanie;
  - E: obrażenia, leczenie na kolanach i śmierć.
- **Obecny rycerz** pochodzi z NightBrand. Atlas buduje `tools/build_sprites.py` (wpis `rycerz` w SPEC). Mapowanie stanów na animacje jest w `spritePlayer()` w `game.js`. Rycerz ma w grze około 40 px wzrostu, a hitbox gracza to 12×30.
- Nowego bohatera dodaj jako osobny wpis w atlasie. Brakujące animacje mogą tymczasowo zostać z NightBrand.

## Co czeka na autora

- opinia o dźwiękach i muzyce;
- test sterowania dotykiem na prawdziwym telefonie.

Kolejne kroki według planu: atak wirowy, potem mapa i szybka podróż. Każdy krok dopiero po akceptacji poprzedniego.

## Uwagi o współpracy

- Pisz po polsku, krótko, bez technicznego żargonu. Działaj sam, bez odsyłania autora do terminala czy ustawień, chyba że naprawdę nie ma innej drogi.
- Autor jest zmęczony problemami z dostępem do plików. Nie każ mu niczego przeciągać ani wrzucać. Pliki są w folderze roboczym, weź je stamtąd.
