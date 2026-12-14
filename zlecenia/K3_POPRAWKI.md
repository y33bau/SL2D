# K3. Poprawki po przeglądzie Nawii

Claude przejrzał K2 i E1–E5 14.12.2026. Praca jest przyjęta. Część poprawek Claude zrobił sam w `game.js` i `nawia.js`, są już w gałęzi `claude/sl2d-setup-fa326d`. Nie zmieniaj ich. Tobie zostały cztery rzeczy, w jednym commicie.

## 1. Izba żony to nieruchomy obraz

Izba jest namalowana z bliska, więc Kat wygląda jak figurka stojąca na stole. To błąd mojego zlecenia. Pokój 5 ma działać jak pomost w pokoju 7, bez chodzenia i bez rysowania postaci.

`art_src/hd/nawia/izba_nawia2.png`, edycja `izba_nawia.png`, dołącz `pomost.png` jako wzór mężczyzny:

```
Edit this painting. The man from the reference now sits on the bench on the right, close beside the woman: broad shoulders, red embroidered cloak with a dark fur collar, grey hair, hood down, no mask. He is seen from behind and slightly from the side, his face is not visible. He has the same scale as the woman. She has stopped sewing and rests her hand on his sleeve. Everything else stays the same.
```

1. Wczytaj oba obrazy w `prepare(5)`. Rysuj je przez `vctx` w całości od `UX` na szerokość 480, potem `fadeMemoryEdges()`.
2. Po 1 s napis „E  ·  Usiądź przy niej”, na dotyku „Dotknij  ·  Usiądź przy niej”. Cały ekran jest polem dotyku, tak jak we wspomnieniach.
3. Po geście `izba_nawia` przenika w `izba_nawia2` przez 1,2 s. Potem te same teksty, X wspomnienie i przejście do pokoju 6, jak teraz. Po wspomnieniu widać od razu `izba_nawia2`.
4. Na telefonie w tym pokoju nie ma gałki ani Skoku, zostaje tylko Pauza. Muzyka gra dalej, ścisza się dopiero od pokoju 7.
5. Odświeżenie strony w pokoju 5 zaczyna scenę od początku.

## 2. Brzeg przy przeprawie

Kat, dusze i Weles stoją teraz na wodzie. Podłoga gry jest na y=224 z 270, czyli na 83% wysokości obrazu. Edycja `przeprawa.png`:

```
Edit this painting. Extend the dark grassy river bank in the foreground upward so that it covers the whole bottom 22% of the picture from the left edge to the right edge, with a level, slightly uneven top line of grass and flat stones. The water begins only above that line. The wooden pier now starts from this bank on the right. The raft, willows, lantern, mist and light stay exactly the same.
```

Na zrzucie stopy wszystkich postaci mają stać na trawie.

## 3. Maciej jest za ciemny

`maciej_nawia.png`, edycja:

```
Edit this picture. The same man in the same pose, lit from the left by warm candlelight, so that his tired kind face, beard and linen shirt are clearly visible. Transparent background. Everything else stays the same.
```

## 4. Szafot w oknie celi

W `poslanie.png` za oknem stoi szubienica z dwiema postaciami. Maciej zginął od topora. Edycja:

```
Edit this painting. Only in the window: replace the gallows with a low wooden scaffold platform with a plain rail, without any beam or rope. One standing figure in a red cloak and one kneeling figure on it, a silent crowd around, heavy snow. Everything else stays exactly the same.
```

**Gotowe, gdy:** od wejścia do Nawii do pomostu nie widać Kata w złej wielkości ani na wodzie, rozmowę z żoną da się przejść palcem i klawiaturą, a po puszczeniu dłoni gra zapisuje pokój 8.
