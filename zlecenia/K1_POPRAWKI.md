# K1. Poprawki po przeglądzie A4–C1

Claude przejrzał zadania A4–C1 14.12.2026. Praca jest przyjęta. Zostało sześć poprawek. Zrób je razem, w jednym commicie.

## 1. Błąd w wyborze rozdziału

Jak powtórzyć: adres `#wisla`, w trakcie gry `save.eighthFlame=true`, pauza, menu główne, „Wybór rozdziału”, „Źródło Wisły”. Konsola pokazuje `undefined is not iterable` i gra się nie uruchamia. Powód: `regionIndex` jest liczony tylko raz, przy wczytaniu strony. Z tego samego powodu po odblokowaniu IX wybór „Matka Niepogody” nic nie robi.

1. Zmień `const regionIndex` na `let regionIndex`.
2. W `step`, na początku obsługi stanu `title`, dodaj `if(SOURCE)regionIndex=save.eighthFlame?8:7;`.
3. W `selectTitle` zamień `if(i===regionIndex){startRun(!hasSave);return}` na `if(i===regionIndex||SOURCE&&i>=7){startRun(!hasSave);return}`.

## 2. Przebudzenie bez limitu czasu

`stepWake` po 20 s sam wyrzuca gracza z chaty. To moja niejasna wskazówka. Gracz ma mieć czas, żeby zauważyć miski, stołeczek i koszulę. Usuń warunek `w.total>=20` i pole `total`.

## 3. Pierwsza kwestia Kantora

Ciemny pas z kwestią „Mrokowidzie, ty wiesz…” zasłania głowę Kantora. Usuń osobny `fadeBand(15,113,…)`. Kwestię pokaż tam, gdzie zwykle jest podpowiedź pod paskiem zdrowia, w dwóch wierszach: „Mrokowidzie, ty wiesz, jak długo” i „człowiek czeka na pozwolenie”. Na czas kwestii powiększ górny pas, żeby objął oba wiersze.

## 4. Ucięte fale

Klatki w `fale.webp` dochodzą do samych krawędzi komórek, więc fala kończy się pionową linią. Popraw to w `art_src/hd/jura/pakuj.cjs`, tylko dla `fale.png`: w każdej komórce 256×256 mnóż przezroczystość przez `Math.min(1,u/44,(255-u)/44)`, gdzie `u` to odległość od lewej krawędzi komórki. Źródłowego PNG nie zmieniaj. Obrażenia i prędkości bez zmian.

## 5. Puste miejsce w chórze

Na ciemnym tle prawie nie widać, gdzie stanąć, a ten cios zabiera 28 zdrowia.

1. Duchy w ścianie chóru: krycie 0,8 zamiast 0,55. W ruchu `chor` zostaje 0,55.
2. Nad przerwą narysuj pionowy snop światła: szerokość 80, od y=70 do y=224, kolor `255,196,104`, krycie od 0 na górze do 0,34 przy podłodze. Boki snopa wygaś na 14 jednostkach.

Zrzut 844×390 ma od razu pokazywać, gdzie stanąć, także po zasłonięciu napisu.

## 6. Dwa obrazy chaty

Na `izba.png` wisi pysk rysia z uszami. Kat nosi drewnianą półmaskę, a uszy ma na kapturze. Dołącz `art_src/hd/bohater/rys/kat_baza_v7.png`.

```
Edit this painting. Replace only the mask hanging on the wall with the carved wooden half-mask worn by the character in the reference image, seen from the front: dark wood with the same carved ornaments, covering only the forehead, eyes and nose, two eye holes, lower edge ending above the mouth. No ears, no mouth, no beard, no animal snout. Same size and same place on the wall. Everything else stays exactly the same.
```

Na `prog.png` świeca stoi na stole, chociaż gracz przed chwilą zabrał gromnicę.

```
Edit this painting. Remove the burning candle and its dish from the table, leave a clean round mark in the ash where it stood. The room is now lit only by dim grey ash light from the doorway and the window. Everything else stays exactly the same.
```

Odbuduj przez `node art_src/hd/chata/pakuj.cjs`.

## Porządek na przyszłość

Zrzuty z testów zapisuj w folderze `zrzuty/` w katalogu głównym i dopisz go do `.gitignore`. Nie zapisuj ich w `art_src`. Zrzutów, które już tam leżą, nie kasuj bez zgody autora.

**Gotowe, gdy:** wybór VIII i IX uruchamia grę także zaraz po odblokowaniu, w chacie można stać minutę, widać twarz Kantora podczas kwestii, fale nie mają pionowej krawędzi, a `node zlecenia/wzory/test_aren.cjs areny.js` kończy się napisem OK.
