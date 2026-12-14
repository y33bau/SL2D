# Gromnica: droga do zakończenia gry

Plan napisał Claude 14.12.2026. Jesteś wykonawcą. Decyzje o fabule, tekstach, liczbach i kolejności są już podjęte.

## Jak pracujesz

1. Przeczytaj ten plik i jedno zadanie, na które wskazuje tabela poniżej. Nie czytaj wszystkich plików naraz.
2. Sprawdź `git status`. Nie ruszaj nieśledzonych szkiców autora. Pracuj na gałęzi `codex/final`. Jeśli jej nie ma, załóż ją od commitu, w którym leży ten plik. Praca z `codex/jura-pieniny-szlif` (46a7867) jest już w nim zawarta.
3. Zrób dokładnie jedno zadanie. Nie poprawiaj niczego obok. Spostrzeżenia wpisz na końcu tego pliku w „Uwagi”.
4. Wykonaj test z zadania. Nie pisz „sprawdzono”, jeśli czegoś nie uruchomiłeś.
5. Zmień stan w tabeli, dopisz dwa zdania na górze „Stan prac” w `AGENTS.md` i zrób jeden commit po polsku.
6. Pokaż autorowi zrzuty i zatrzymaj się. Następne zadanie zaczynasz po słowach autora „dalej”.
7. Na GitHub wysyłasz tylko po wyraźnej zgodzie autora.

Jeśli czegoś nie da się zrobić tak, jak opisano, zatrzymaj się i napisz jednym zdaniem, co przeszkadza. Nie wymyślaj obejścia.

Numery wierszy w `game.js` się zmieniają. Szukaj po nazwach funkcji.

## Stałe zasady

- Teksty w cudzysłowach „…” przepisuj co do znaku. Nie dopisuj własnych kwestii.
- Do rozdziału IX nic w grze nie zdradza, kto dopisał imię Macieja.
- Nowe pole zapisu, które ma przejść do następnej krainy, dopisz do `CARRIED` w `game.js`.
- Ruch, czas i efekty licz w `step`, nigdy w rysowaniu. Błysk po trafieniu rysuj przez `whiten()`.
- Szerokość widoku to `W` (480–640), scenę o szerokości 480 przesuwa `UX`. Ekrany w oknach rysuj przez `page()`.
- Obrazy wczytuj przez `painting()` albo `slim()` dopiero tam, gdzie są potrzebne.
- Teksty rysuj przez `lettering` albo `txt` czcionkami gry. Nie wpisuj nowych nazw czcionek.
- Każda interakcja działa na klawiaturze (E), padzie i dotyku. W zleceniach jest napis „E  ·  …”. Na dotyku pokaż „Gałka w górę  ·  …” w grze, a „Dotknij  ·  …” na nieruchomym obrazie.
- Nie zmieniaj wyglądu Kata, sterowania, starych zapisów i repo `wyprawa`.

## Obrazy: wspólny opis

Do każdego obrazu dołącz jako wzór stylu `art_src/hd/jura/korony.png` i `art_src/hd/jura/pismo.png`. Tam, gdzie w prompcie jest `[WSPÓLNY POCZĄTEK]`, wklej:

```
Painted 2D game background, dark Polish folk horror, 17th–18th century southern Poland, oil painting with visible fine brushwork, muted browns, ash greys and deep greens, warm amber candlelight as the only strong colour, mournful and quiet, no gore. Side view at eye level, sharp detail, 16:9 landscape, 1672×941. No text, no letters, no signature, no border, no user interface. If the sky is visible, the sun is a black eclipsed disc with a thin pale rim, never an ordinary sun.
```

Tła, po których chodzi postać: najważniejsze rzeczy na wysokości 35–80% kadru. Dolne 17% to spokojny, ciemny pas gruntu, bo zasłania go podłoże gry.

Arkusze postaci (`[ARKUSZ]`): siatka 3×2, całość 1536×1024, komórka 512×512, prawdziwa przezroczystość, bez cienia na tle, postać patrzy w LEWO, stała wielkość, stopy we wszystkich komórkach na tej samej linii co w `art_src/hd/jura/kantor_ruch.png`. Nic nie wychodzi poza komórkę, margines co najmniej 12 px. Dołącz `kantor_ruch.png` jako wzór skali. W miejsce `[ARKUSZ]` wklej:

```
Character sprite sheet, 3 columns and 2 rows, 1536×1024, six full-body poses of the same character, facing LEFT, same size and same foot line in every cell, at least 12 px margin, real transparent background, no ground shadow, painted in the same style as the reference.
```

Źródła PNG zapisuj w folderze `art_src` podanym w zadaniu, gotowe WebP w `assets`. Nowy folder dostaje kopię `art_src/hd/jura/pakuj.cjs` ze zmienioną ścieżką wyjścia. Usuń z kopii blok dla `_ruch.png`, bo wycina on tło Kantora.

Odrzuć obraz i zrób go ponownie, jeśli są na nim litery, zwykłe słońce, dodatkowe palce albo inne osoby i światło niż w poprzednich scenach.

## Test po każdym zadaniu

1. `node --check game.js` i `node --check` każdego zmienionego pliku JS.
2. Serwer `python -m http.server 8000`, strona wskazana w zadaniu, konsola bez błędów i bez brakujących plików.
3. Ekran 1440×810 i emulacja telefonu 844×390. Zrzuty obu.
4. Testuj w osobnym oknie prywatnym. Nie kasuj zapisów autora.
5. Wpisz w `AGENTS.md`, czego nie sprawdzono.

## Kolejność i stan

| Nr | Zadanie | Plik | Stan |
| --- | --- | --- | --- |
| A1 | Czarne słońce w ruinach i na Sokolicy | 01_JURA_PIENINY.md | zrobione, 46a7867 |
| A2 | Rozłożony list w VI wspomnieniu | 01_JURA_PIENINY.md | zrobione, 46a7867 |
| A3 | Odręczny podpis „Jakub” | 01_JURA_PIENINY.md | zrobione, 46a7867 |
| A4 | Podłogi aren, fale i zapowiedzi | 01_JURA_PIENINY.md | zrobione |
| A5 | Walka z Kantorem | 01_JURA_PIENINY.md | zrobione |
| A6 | Walka z Flisakiem | 01_JURA_PIENINY.md | zrobione |
| A7 | Pieśń bez ostatniej nuty | 01_JURA_PIENINY.md | zrobione |
| K1 | Poprawki po przeglądzie A4–C1 | K1_POPRAWKI.md | zrobione |
| B1 | Przebudzenie w chacie | 02_POCZATEK_I_TATRY.md | zrobione |
| B2 | Trzy czerwone ściegi przy drogach | 02_POCZATEK_I_TATRY.md | zrobione |
| B3 | VII wspomnienie oczami Macieja | 02_POCZATEK_I_TATRY.md | zrobione |
| C1 | Podział na rozdziały VIII i IX | 03_MATKA_NIEPOGODY.md | zrobione |
| C2 | Obrazy Diablaka i Matki Niepogody | 03_MATKA_NIEPOGODY.md | zrobione |
| C3 | Walka z Matką Niepogody | 03_MATKA_NIEPOGODY.md | zrobione |
| C4 | Ósmy dzwon i VIII wspomnienie | 03_MATKA_NIEPOGODY.md | zrobione |
| D1 | Chata z ciemnym oknem | 04_ZRODLO_WISLY.md | zrobione |
| D2 | Trzy pytania Odbicia | 04_ZRODLO_WISLY.md | zrobione |
| D3 | IX wspomnienie, własną ręką | 04_ZRODLO_WISLY.md | zrobione |
| K2 | Poprawki po przeglądzie K1–D3 | K2_POPRAWKI.md | zrobione |
| E1 | Wejście do Nawii i pokoje opowieści | 05_NAWIA.md | zrobione |
| E2 | Droga za ściegami | 05_NAWIA.md | zrobione |
| E3 | Żona i X wspomnienie | 05_NAWIA.md | zrobione |
| E4 | Przeprawa | 05_NAWIA.md | zrobione |
| E5 | Ostatni gest | 05_NAWIA.md | zrobione |
| K3 | Poprawki po przeglądzie Nawii | K3_POPRAWKI.md | zrobione |
| F1 | Światło w oknie i izba | 06_EPILOG.md | zrobione |
| F2 | Deszcz, noc, świt i napisy | 06_EPILOG.md | zrobione |
| G1 | Księga dróg i Próby bossów | 07_ZAMKNIECIE.md | zrobione |
| G2 | Pełne przejście i balans | 07_ZAMKNIECIE.md | zrobione przez Claude’a, zatwierdzone przez autora |
| G3 | Wydanie 1.0 | 07_ZAMKNIECIE.md | do zrobienia |

## Decyzje przyjęte w tym planie

- VIII i IX zostają na jednej mapie Źródła Wisły. Dzieli je walka na Diablaku i ósmy dzwon. Stare zapisy działają dalej.
- Jakub to prawdziwe imię Kata i nikogo innego. Przez większość gry znamy go jako Mrokowida. Imię pierwszy raz pada w IV. Potem używają go mnich i bliscy, a obcy i wrogowie mówią „Mrokowidzie” albo „Kacie”.
- V wspomnienie pokazuje dzieciństwo Kata: ojciec prowadzi rękę małego Jakuba. W X syn Kata pisze na jego dłoni to samo imię, „Jakub”. Syn nie ma w grze imienia. Nie wymyślaj go.
- Jeśli `propozycja_fabuly_dla_claude.txt` mówi inaczej, obowiązują zlecenia.
- Nawia i epilog nie mają walk. Ostatnią walką jest Odbicie.
- Nowe zwykłe potwory i rozbudowa Rzeszowa są poza tym planem. Można je dodać po wydaniu.

## Uwagi

(tu wpisuj spostrzeżenia spoza swojego zadania)
