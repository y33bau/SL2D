# G01 — Kat Pokutnik

Gromnica, izometryczna gra RPG akcji (soulslike) na PC. Godot 4.7.2, Forward+, gałąź `chatgpt/G01` od `9b608b6`. Do recenzji Claude’a.

## Zmiany

- `narzedzia/kat.js` — przygaszony kożuch ma cztery łaty ze szwami krzyżykowymi i kremową listwę. Półmaska kończy się na nosie, ma zagłębione czarne szczeliny, romb, słoje i po trzy nacięcia na policzkach. Pod nią są wąsy i 51 falujących pasm siwej brody o długości do około 0,45 m. Krótsze poły i ręcznik odsłaniają szarawary, onuce i buty z wywiniętymi noskami. Pięści mają kciuki i zaokrąglone palce wokół uchwytów. Mankiety są gładkie, głowa z uszami i kapturem ma skalę 0,92.
- `modele/kat.glb` — eksport tylko Kata przez `eksport_modeli.mjs` z three 0.170.0 dał **38 571 trójkątów** przy limicie 40 000. Porównanie plików potwierdziło te same nazwy i położenia stawów oraz identyczne dane siatek topora, latarni i osobnej tarczy (1136 trójkątów).
- `skrypty/kat.gd` — kolana odchylają poły, ręcznik podąża za ich przednią krawędzią, a przy bloku lewa dłoń z latarnią wychodzi obok tarczy po minięciu łokcia. Zmiany dotyczą tylko animacji.
- `zlecenia/zrzuty/G01/.gdignore` — wyłącza materiały do recenzji z importu do gry.
- `AGENTS.md` — wpis w stanie prac wersji Godot.

## Testy

- Import bez SCRIPT ERROR. Zasady — **18 OK**, 0 BŁĄD.
- Klawisze, mysz, menu i symulowany pad — **28 OK**, 0 BŁĄD w ostatniej próbie. W poprzedniej próbie raz zawiódł powrót do kapliczki po śmierci. Zlecenie przewiduje 29 prób, ale w `test/test.gd` jest 18 wywołań `_ok` w `_klawisze` i 10 w `_pad_proby`. Skrypt pozostał bez zmian.
- Przejście doliny — 19/20 w pierwszej serii i **20/20** po ostatniej korekcie graficznej. W pierwszej serii bot nie ukończył próby 17. Po sześciu zgonach miał pełne zdrowie, trzy zapalone watry i cel `kolyba`, pozycja (25,50 m, 2,50 m). Przyczyna nieustalona.
- RTX 4070 SUPER, 2560×1440. Mediany przed zmianą w kolejności pomiaru wynosiły 4,51 / 5,55 / 6,02 / 5,90 / 5,20 / 5,19 ms. Największy wzrost wyniósł 0,47 ms nad potokiem przy limicie 0,50 ms.
- Przy zamykaniu niektórych prób Godot zgłaszał `ObjectDB instances were leaked` i `resources still in use at exit`. Takie komunikaty występowały także przed zmianami.

### Wyniki obu serii i końcowy pomiar

```text
WYNIK: ukończone 19 z 20 w 46958 ms, średnio 0.75 zgonu. [koniec, czas, zgony, świeca]: [[true, 91.3, 0, false], [true, 96.1, 0, false], [true, 95.1, 0, false], [true, 84.8, 0, false], [true, 85.6, 0, false], [true, 153.5, 1, false], [true, 157.0, 1, false], [true, 91.8, 0, false], [true, 273.7, 3, false], [true, 147.4, 1, false], [true, 147.8, 1, false], [true, 87.6, 0, false], [true, 85.9, 0, false], [true, 83.6, 0, false], [true, 169.9, 1, false], [true, 87.9, 0, false], [false, 410.6, 6, false], [true, 146.8, 1, false], [true, 84.7, 0, false], [true, 92.3, 0, false]]
WYNIK: ukończone 20 z 20 w 50746 ms, średnio 0.80 zgonu. [koniec, czas, zgony, świeca]: [[true, 214.6, 2, false], [true, 95.0, 0, false], [true, 92.5, 0, false], [true, 85.0, 0, false], [true, 248.9, 3, false], [true, 89.6, 0, false], [true, 94.6, 0, false], [true, 200.8, 2, false], [true, 83.4, 0, false], [true, 86.8, 0, false], [true, 210.1, 2, false], [true, 91.1, 0, false], [true, 215.6, 2, false], [true, 156.3, 1, false], [true, 234.6, 2, false], [true, 91.8, 0, false], [true, 89.6, 0, false], [true, 88.6, 0, false], [true, 88.7, 0, false], [true, 214.6, 2, false]]
POMIAR start: mediana 4.27 ms, 99% klatek poniżej 5.00 ms, najdłuższa 5.12 ms, okno (2560, 1440)
POMIAR gaj z ogniem: mediana 5.52 ms, 99% klatek poniżej 6.35 ms, najdłuższa 7.55 ms, okno (2560, 1440)
POMIAR potok: mediana 6.49 ms, 99% klatek poniżej 7.79 ms, najdłuższa 8.48 ms, okno (2560, 1440)
POMIAR kolyby: mediana 5.71 ms, 99% klatek poniżej 6.51 ms, najdłuższa 6.82 ms, okno (2560, 1440)
POMIAR mogiła: mediana 4.99 ms, 99% klatek poniżej 6.53 ms, najdłuższa 7.00 ms, okno (2560, 1440)
POMIAR arena, walka: mediana 4.84 ms, 99% klatek poniżej 6.01 ms, najdłuższa 6.43 ms, okno (2560, 1440)
```

## Zrzuty

Po lewej wersja wyjściowa, po prawej zmieniona. Uruchomiono polecenia z `--windowed --resolution 1600x900`. Godot zapisał PNG w 2560×1440. Poniżej kadry z tych plików i pełne widoki startu pomniejszone do 1600×900.

[Przód](zrzuty/G01/1_przod.jpg) · [Bok](zrzuty/G01/2_bok_lewy.jpg) · [Tył](zrzuty/G01/3_tyl.jpg) · [Głowa](zrzuty/G01/6_glowa.jpg) · [Bieg](zrzuty/G01/8_bieg.jpg) · [Blok](zrzuty/G01/7_blok.jpg)

[Kamera gry przed zmianą](zrzuty/G01/1_start_przed.jpg) · [Kamera gry po zmianie](zrzuty/G01/1_start_po.jpg)

Po każdym z sześciu etapów obejrzałem zbliżenia. Sprawdziłem również 35 zrzutów z gry. W dodatkowym ujęciu biegu kolano początkowo przebijało łatę, po poprawce materiał pozostaje na wierzchu. Po domknięciu nogawek i korekcie ręki ponownie sprawdziłem przewrót, blok i parowanie.

## Czego nie sprawdziłem

Dodatkowe ujęcia leczenia, śmierci i sześciu faz biegu wykonałem przed ostatnią korektą nogawek i ręki. Nie sprawdziłem każdej klatki ani wszystkich kątów kamery. Nie grałem ręcznie, nie testowałem fizycznego pada, dźwięku ze słuchu, słabszego komputera ani wydania EXE.

## Propozycje

Uzgodnić w instrukcji liczbę prób sterowania z aktualnym skryptem i osobno sprawdzić trasę bota przy kolibie.
