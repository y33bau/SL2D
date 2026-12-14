# F. Epilog nad Wisłą

Obrazy: `art_src/hd/epilog/`, wynik `assets/epilog/`.

## F1. Światło w oknie i izba (pokoje 8 i 9)

Pokoje działają jak w Nawii: `enterNawia(8)` i `enterNawia(9)`, bez walki i HUD.

**Pokój 8.** Tło z pola 712 Źródła Wisły i chata z `chata.webp`, teraz druga komórka, ze światłem w oknie. Środek chaty na x=330, wysokość 140 jednostek. Kat idzie od lewej do drzwi. „E  ·  Zapukaj”. Trzy puknięcia jak w D1, 1 s ciszy, przejście do izby.

**Pokój 9.** Nieruchome obrazy, bez chodzenia. Najpierw zrób pierwszy, pozostałe to jego edycje.

`izba1.png`, dołącz `art_src/hd/bohater/rys/kat_baza_v7.png`:

```
[WSPÓLNY POCZĄTEK] Inside a small highlander cottage in the evening. By the window on the left sits a very old grey-haired woman in a dark shawl, calm, hands in her lap. On the table two bowls, one of them dusty and untouched for years. An unlit candle stands on the window sill. On the right, near the door, stands the executioner from the reference, hood down, wooden lynx mask on his face, long grey beard, an iron lantern with a small flame in his hand, axe at his side.
```

`izba2.png`:

```
Edit this painting. The executioner now kneels before the old woman and holds the lantern out to her. His wooden mask lies on the floor beside him. His face is visible for the first time: a tired man of about fifty with a long grey beard. Everything else stays the same.
```

`izba3.png`:

```
Edit this painting. The candle on the window sill now burns brightly. The flame in the man's lantern is only a faint red ember. The old woman has laid one hand on his shoulder. Everything else stays the same.
```

`izba4.png`:

```
Edit this painting. The man now sits on the bench by the table, the axe leans against the wall by the door, far from him. Both look at the window and the burning candle. The lantern is dark. Everything else stays the same.
```

| gest | obraz po geście | teksty |
| --- | --- | --- |
| „E  ·  Zdejmij maskę” | `izba2` | „Przyniosłem pani jego płomień.”, potem „Długo ci zeszło, Jakubie.” |
| „E  ·  Podaj gromnicę” | `izba3` | 2 s ciszy, „Wybaczcie mi.”, potem „Ja ci już dawno wybaczyłam. To ty nie umiesz.” |
| „E  ·  Odłóż topór” | `izba4` | bez tekstu, 4 s |

Obrazy przenikają przez 1,2 s. Teksty przechodzą same po 3,4 s, E przyspiesza. Kwestie Kata kolorem `#ffebc5`, kobiety `#f3d9b4`. Od zdjęcia maski gra nie używa już słowa „Mrokowid”.

**Gotowe, gdy:** scena nie ma muzyki, słychać tylko ogień i rzekę, a teksty mieszczą się na telefonie.

## F2. Deszcz, noc, świt i napisy

1. Dziewięć istniejących teł, po jednym z krainy, po 2,6 s, przenikanie 0,6 s. Kolejność: Rozstaje, Żupa, Knieja, Połoniny, Jura (`ruiny`), Pieniny (`korony`), Tatry, Diablak, Źródło. Wczytaj je dopiero w pokoju 9. Na obrazie pada deszcz: 90 ukośnych kresek rysowanych w kodzie. Popiołu nie ma.
2. Trzy nowe obrazy, po 6 s każdy.

`zachod.png`:

```
[WSPÓLNY POCZĄTEK] View from a cottage window over a quiet river valley in the Beskid mountains after rain. The black eclipsed sun touches the mountain line and sinks behind it. One candle burns on the window sill in the foreground. Clear water flows between stones below.
```

`noc.png`:

```
Edit this painting. It is now deep night, the sun is gone, the sky is full of stars. The candle on the sill is the only warm light. Everything else stays the same.
```

`swit.png`. To jedyne zwykłe słońce w całej grze, więc usuń z początku promptu zdanie o czarnym słońcu:

```
Edit this painting. It is now a clear morning. An ordinary warm golden sun rises over the same mountains, soft light on the river, green grass, thin morning mist. The candle on the sill has burned low but still glows. Everything else stays the same.
```

3. Na świcie „Dopóki płynie, pamięta.” przez 5 s. Potem tytuł z obrazu `painted.tytul`.
4. Napisy końcowe przewijane przez 40 s, E przyspiesza:
   - „Gromnica”
   - „Scenariusz, reżyseria i świat gry: y33bau”
   - „Grafika, kod i dźwięk powstały z pomocą narzędzi AI: ChatGPT, Codex i Claude”
   - „Muzyka i część dźwięków: NightBrand”
   - „Czcionki: Grenze, Grenze Gotisch i Jacquard 24, licencja SIL Open Font License”
   - „Dziękuję, że niosłeś światło.”

   Zapytaj autora, jak chce być podpisany, zanim zamkniesz zadanie.
5. `save.finished=true`, zapis i menu główne. Gdy zapis `SOURCE_KEY` ma `finished`, menu używa obrazu `swit` i nie sypie popiołem.
6. „Kontynuuj” po ukończeniu stawia Kata przy kapliczce „Stara jodła”. Świat gry pozostaje taki jak przed zakończeniem.

**Gotowe, gdy:** od puszczenia dłoni w E5 do menu wszystko idzie bez błędu na komputerze i telefonie. Odświeżenie strony w trakcie napisów nie psuje zapisu.
