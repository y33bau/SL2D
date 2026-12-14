# E. Rozdział X: Nawia

Bez walk, śmierci i paska zdrowia. Kat idzie, unosi gromnicę i słucha. Całość trwa około 10 minut.
Obrazy: `art_src/hd/nawia/`, wynik `assets/nawia/`, chyba że podano inaczej. Z początku promptów w tym pliku usuń zdanie o słońcu i dodaj `No sun in the picture.`

## E1. Wejście i pokoje opowieści

Nawia działa w tym samym zapisie i adresie co Źródło Wisły, tak jak komnaty Echa. Nie twórz nowej mapy ani nowego zapisu.

1. Nowy plik `nawia.js`, budowa jak w `lancut.js`: `window.createNawia=function(c,painting,note){…return {prepare,step,draw}}`. Rysuje sceny. Ruch, zapis i teksty zostają w `game.js`. Wczytaj go w `index.html` przed `game.js`.
2. `save.nawia`: brak przed wejściem, potem numer pokoju 1–9. Zapisuj przy każdym wejściu do pokoju. Pokoje 1–7 to Nawia, 8 i 9 to epilog.
3. `enterNawia(n)` według wzoru `enterMarketMemory`: `echoRoom={nawia:n,lift:0,t:0}`, czyści wrogów, pociski i efekty, Kat wchodzi na x=36.
4. W funkcji `T` dla `echoRoom.nawia` płaska podłoga: `return y>=14?1:0`, tak jak dla areny.
5. `startRun(false)`: gdy `SOURCE&&!practice&&save.nawia&&!save.finished`, po przygotowaniu świata wywołaj `enterNawia(save.nawia)`.
6. Działają chodzenie, skok i E. Atak, mocny cios, unik, leczenie i parowanie są wyłączone. Na telefonie pokaż gałkę, Skok i Pauzę: nowa wartość `data-surface="nawia"` w `index.html`.
7. E w dowolnym miejscu unosi albo opuszcza gromnicę. `echoRoom.lift` dochodzi do 1 albo 0 przez 0,35 s. Uniesiona świeci kołem o promieniu 110 wokół Kata. Przy odbiciu, postaci albo wyjściu E wykonuje działanie opisane na ekranie.
8. HUD jest ukryty. Muzyka: utwór tytułowy, głośność 0,35.
9. Przycisk „Wejdź do źródła” po D3: biały ekran 1 s i pokój 1.
10. Dopisz „Nawia” do `regions` i „X” do `roman`. Miniatura to `brzeg.webp`. Wejście z menu działa, gdy zapis `SOURCE_KEY` ma `nawia`. Inaczej `sfx.deny()`.

Pokój 1, `brzeg.png`:

```
[WSPÓLNY POCZĄTEK] The other side of the water: a silent riverbank where the river hangs overhead instead of the sky, its surface rippling softly with pale light. Below, grey meadow, bare willows growing upside down from the water above, distant candle lights reflected where stars should be. Deep blue-grey and pale gold. Empty and calm.
```

Po wejściu napis „Nawia”, pod nim „Rozdział X”, 4 s. Wyjście po prawej, przy x>450, bez przycisku. Dopóki E2 nie jest gotowe, prowadzi do menu.

**Gotowe, gdy:** po zamknięciu karty w pokoju 1 „Kontynuuj” wraca do pokoju 1, a stare zapisy Źródła działają jak wcześniej.

## E2. Droga za ściegami (pokoje 2, 3 i 4)

Każdy pokój to zniekształcone wspomnienie trzech krain i trzy odbicia, w które można wejść. Właściwe ma trzy czerwone ściegi.

| pokój | plik | właściwe odbicie | opis do promptu |
| --- | --- | --- | --- |
| 2 | `droga1.png` | prawe | `A magnate's ballroom flooded with salt water, crystal chandeliers crusted with salt, silver birches growing out of the parquet.` |
| 3 | `droga2.png` | lewe | `Golden mountain grass waving inside the nave of a burnt monastery, a calm river flowing between the choir stalls.` |
| 4 | `droga3.png` | środkowe | `The still black surface of a mountain lake lying on a stony storm summit, a wide river flowing across the sky above it.` |

Prompt: `[WSPÓLNY POCZĄTEK]`, opis z tabeli i zdanie `Three tall, still, mirror-like sheets of water stand upright at the left quarter, the centre and the right quarter of the picture.`

`odbicia.png`, 768×256, przezroczysty, 3 komórki:

```
Three pale linen shirt sleeves of a child, one per cell, transparent background, painted style like the reference. First sleeve: exactly three short parallel red stitches. Second sleeve: exactly two short red stitches. Third sleeve: exactly four short grey stitches.
```

1. Odbicia stoją na x=120, 240 i 360. Przy opuszczonej gromnicy są puste.
2. Przy uniesionej, w promieniu 110, w każdym pojawia się rękaw, wysokość 44. We właściwym trzy czerwone ściegi, w dwóch pozostałych wersja druga i trzecia.
3. Przy odbiciu: bez światła „E  ·  Unieś gromnicę”, ze światłem „E  ·  Wejdź”. Opuszczenie gromnicy działa wtedy po odejściu od odbicia.
4. Złe odbicie: obraz marszczy się 1 s, napis „Nie tędy, Jakubie.”, Kat wraca na początek pokoju. Bez kary.
5. Właściwe: jasny błysk wody i następny pokój.

**Gotowe, gdy:** drogę da się znaleźć przy wyciszonej grze, a różnicę widać także na telefonie.

## E3. Żona i X wspomnienie (pokój 5)

`izba_nawia.png`, dołącz `art_src/hd/chata/izba.png`:

```
[WSPÓLNY POCZĄTEK] The same cottage interior as in the reference, but clean, without ash, standing open to a calm dark river where the far wall should be. Three wooden bowls on the table, all filled. A woman in a simple linen dress and dark headscarf sits on the bench on the right, sewing the sleeve of a child's shirt with red thread, her face gentle and tired. Beside her an empty place. Warm quiet light.
```

1. Kat podchodzi do x=300. „E  ·  Usiądź przy niej”.
2. Kolejne teksty, każdy na E:
   - „Jakubie, znalazłam go.”
   - „Zostawiałam ci nitki przy drogach. Wiedziałam, że pójdziesz za światłem.”
   - „Najpierw zobacz, po co im był potrzebny.”
3. `openWax(10)` z powrotem do tego pokoju przez `waxScene.after` z zadania C4. Obraz `art_src/hd/wosk/poslanie.png`, wynik `assets/wosk/`:

```
[WSPÓLNY POCZĄTEK] A dark monastery cell. An old abbot kneels by a bed, holding the hand of a pale sleeping person covered with a white blanket, whose face is turned away from the viewer. Seven burnt-out candles around the bed. Through the window, heavy snow and, far away, a small wooden scaffold with a crowd. The viewer's own hand reaches toward the sleeping person's lips.
```

4. „E  ·  Przyłóż dłoń do ust”. Cisza 1,5 s, jeden oddech `noise(1.4,.05,700,'bandpass')`, potem po 3,4 s każde:
   - „Maciej umarł. Ktoś inny nabrał tchu.”
   - „Przełożony nie umiał się pożegnać.”
   - „Od tamtej chwili nikt nie mógł odejść.”
5. Po powrocie: „On czeka przy wodzie. Chodź.” i pokój 6.

**Gotowe, gdy:** rozmowę i wspomnienie da się przejść palcem, a po odświeżeniu strony w pokoju 5 zaczynają się od początku.

## E4. Przeprawa (pokój 6)

`przeprawa.png`:

```
[WSPÓLNY POCZĄTEK] The bank of a wide dark river in the land of the dead. Bare willows on the left, on the right a simple wooden pier and an empty wooden raft tied to it. The other bank disappears in pale mist. Still water, no people.
```

`weles.png`, 1024×1024, przezroczysty:

```
A tall motionless figure of the old Slavic god Veles as a ferryman's guardian: heavy fur cloak, deer antlers, face hidden in shadow, a long plain staff in one hand, facing LEFT, full body, transparent background, dignified and calm, not monstrous. Painted style like the reference.
```

`dusze.png`, 1536×1024, 4 kolumny i 2 rzędy:

```
Eight full-body calm souls of the dead, one per cell, 4 columns and 2 rows, transparent background, same scale and foot line, facing RIGHT, each holding one unlit candle with both hands: a pale young noblewoman; a widow in a salt-crusted dress; a charcoal burner; an old shepherd; an old cantor in a worn cope; a highlander; a monk; a small girl. Peaceful, slightly translucent, not frightening. Painted style like the reference.
```

`maciej_nawia.png`, 512×1024, przezroczysty:

```
Full-body figure of a charcoal burner about forty years old, kind tired face, short beard, soot-stained linen shirt and dark vest, no wounds, facing LEFT, one hand slightly raised in greeting. Transparent background, painted style like the reference.
```

Wysokość w grze: Weles 108, Maciej 58, dusze 54, dziewczynka 38.

1. Weles stoi na x=430. Gdy Kat dojdzie do x=110, pada: „Ilu ich tam niesiesz?” i „E  ·  Unieś gromnicę”.
2. Przy uniesionej gromnicy na brzegu pojawia się osiem dusz, od x=130 co 30. Po opuszczeniu bledną, ale nie znikają.
3. Gdy Kat z uniesioną gromnicą mija duszę, jej świeca zapala się na stałe, a melodia `SONG` gra dalej o cztery nuty i dokłada jeden cichy głos. Ósma świeca kończy na nucie 68. Nie pokazuj licznika.
4. Duszy nie da się minąć bez światła. Przy opuszczonej gromnicy Kat zatrzymuje się przed pierwszą niezapaloną świecą.
5. Po ósmej świecy dusze kolejno, co 0,5 s, zmieniają się w światło i płyną do tratwy. Gromnica przygasa do jednego małego płomienia.
6. Przy x=385 pojawia się Maciej. „Ona cię pozna. Po świetle.” Potem „E  ·  Wejdź na pomost” i pokój 7.

**Gotowe, gdy:** cofanie się, opuszczanie gromnicy i skakanie nie psują kolejności.

## E5. Ostatni gest (pokój 7)

Jeden nieruchomy obraz, bez chodzenia. Syn kreśli palcem na dłoni ojca jego prawdziwe imię, „Jakub”. Tak samo ojciec uczył pisać małego Jakuba w V. Nie dodawaj wyjaśnienia.

`pomost.png`:

```
[WSPÓLNY POCZĄTEK] Close, tender view from behind: a broad-shouldered man in a red cloak, without a mask and with grey hair, sits on the edge of a wooden pier beside a small boy of about eight. The boy holds the man's open hand in his lap and draws on the palm with one finger. In front of them a wooden raft with a raftsman and a woman waiting. Dark still river, pale light on the water. Faces are not visible.
```

`pomost2.png`, edycja poprzedniego:

```
Edit this painting. The boy now sits on the raft next to the woman. The man sits alone on the pier in the same place, his open hand still in his lap. Everything else stays the same.
```

Pismo: gotowy obraz `assets/jura/jakub.webp` (2172×724), odsłaniany w dwóch częściach: „Jaku” i „b”. Granice liter i wycinanie haczyka przy „k” weź z `drawWax`, z gałęzi wspomnienia V. Litera „b” zaczyna się na x=1760. Narysuj go jasną barwą nad wodą, szerokość 130, środek na x=240, y=72.

| krok | warunek | co się dzieje |
| --- | --- | --- |
| 0 | start | „Przytrzymaj E  ·  Weź syna za rękę”, na dotyku „Przytrzymaj palec  ·  Weź syna za rękę” |
| 1 | `holding()` z D3 | cisza i szum wody. Litery J, a, k, u po 1,4 s każda. Puszczenie zatrzymuje rysowanie, niczego nie cofa |
| 2 | „Jaku” gotowe | „Tato, teraz już sam umiem.” przez 3 s |
| 3 | potem | „Puść dłoń” |
| 4 | gracz nadal trzyma | nic. Bez licznika, ponaglania i końca. Scena trwa tak długo, jak chce gracz |
| 5 | puszczenie | syn dopisuje „b” przez 0,8 s. Brzmi brakująca nuta 69 razem z 57, 64 i 73: `tone(f,5,'triangle',.06)` |
| 6 | 2 s później | `pomost2`, po 4 s kadr powoli zasłania mgła przez 6 s |
| 7 | koniec | czerń 2 s i pokój 8 |

Jeśli gracz puści w kroku 2, poczekaj, aż pojawi się „Puść dłoń”, i przejdź do kroku 5.
Esc otwiera pauzę, ale nie pomija sceny.

**Gotowe, gdy:** trzymanie przez dwie minuty działa, zmiana okna nie blokuje sceny, a ostatnia nuta pada dokładnie raz w całej grze.
