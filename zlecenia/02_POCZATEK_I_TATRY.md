# B. Początek gry i Tatry

## B1. Przebudzenie w chacie

Nowa pokuta w rozdziale I zaczyna się teraz od razu na trakcie. Dodaj krótką scenę przed pierwszym ruchem. Uruchamia ją tylko `startRun(true)` przy `castleRoute&&!castleTrial`. Próba zamku, inne krainy, kontynuacja i powrót po śmierci jej nie pokazują.

Obrazy w `art_src/hd/chata/`, wynik `assets/chata/`.

`izba.png`:

```
[WSPÓLNY POCZĄTEK] Inside a poor wooden cottage at the edge of a village. Everything is covered with a layer of grey ash. On the table three wooden bowls, one much smaller. By the clay stove a small child's stool. Over the bench hangs a child's linen shirt with three short red stitches on the sleeve, clearly visible. On the wall hangs a dark wooden lynx mask. A single thick candle burns on the table inside an open iron lantern. Through the small window a black eclipsed sun over distant rooftops. Nobody in the room.
```

`prog.png`, dołącz `izba.png`:

```
[WSPÓLNY POCZĄTEK] The same cottage interior as in the reference, now seen towards the open front door. Outside, ash falls over a muddy road and distant town rooftops under the black sun. The hook where the mask was hanging is empty and the lantern is gone from the table. Nobody in the room.
```

Nowy stan gry `'waking'`, dane `game.wake={step:0,t:0}`. W `drawUI` ma działać tak jak stan `wax`: cały ekran reaguje na dotyk przez `area(0,0,W,H,null,'interact')`, przyciski są ukryte.

| krok | obraz | napis | przejście |
| --- | --- | --- | --- |
| 0 | czarny ekran | „Idź za dzwonami. I nie pozwól jej zgasnąć.” | po 3,2 s albo E |
| 1 | `izba`, rozjaśnia się przez 1,5 s | „E  ·  Weź gromnicę” | E: ogień przygasa i wraca, cichy trzask |
| 2 | `izba`, cała o 25% ciemniejsza | „E  ·  Załóż maskę” | E: 0,4 s czerni |
| 3 | `prog` | „E  ·  Wyjdź” | E: uderzenie dzwonu, dalej zwykły start |

Esc pomija całość. Nie opisuj misek, stołeczka ani koszuli. Gracz ma je zauważyć sam.

**Gotowe, gdy:** scenę da się przejść w 20 s, ale nic nie pogania gracza, działa na dotyku i padzie, a po „Nowa pokuta” w innych krainach się nie pojawia.

## B2. Trzy czerwone ściegi

Żona zostawiała po drodze znak: trzy krótkie, czerwone, równoległe ściegi. W ogrodach Łańcuta nić już jest. Dodaj po jednym znaku w ośmiu krainach. To tylko ozdoba: bez napisu, nagrody i dźwięku.

Jeden obraz `art_src/hd/chata/sciegi.png`, 768×256, przezroczysty, 3 komórki po 256 px:

```
Three small props for a side-view game on a transparent background, one per cell: a torn strip of pale linen tied to a bare twig; a strip of linen nailed to a short wooden post; a folded kerchief hanging on the arm of a small wooden cross. Each piece of cloth has exactly three short parallel red stitches. Muted weathered colours, the red thread is the only strong colour. Painted style like the reference.
```

Tablica `STITCHES` z polem i numerem komórki, rysowana razem z rekwizytami krainy. Wysokość obrazka 26 jednostek, dół na `surfaceRow(pole)*16`.

| kraina | pole | komórka |
| --- | --- | --- |
| Rozstaje | 318 | 2 |
| Żupa | 124 | 1 |
| Knieja | 346 | 0 |
| Połoniny | 655 | 0 |
| Jura | 331 | 2 |
| Pieniny | 606 | 0 |
| Tatry | 512 | 1 |
| Źródło Wisły | 684 | 0 |

Jeśli bliżej niż 4 pola stoi kapliczka, znak, urna albo dzwon, przesuń ścieg o 6 pól w prawo i zapisz to w „Uwagach”.

**Gotowe, gdy:** masz osiem zrzutów i na każdym ścieg widać, ale nie rzuca się w oczy.

## B3. VII wspomnienie: oczami Macieja

Po siódmym dzwonie w Tatrach. Wzór układu to IV wspomnienie (`drawMonk`): wysoki obraz i powolny ruch w górę.

`art_src/hd/wosk/szafot_maciej.png`, pionowy, proporcje 2:3:

```
Painted vertical scene, dark Polish folk horror, oil painting, first-person view of a kneeling man on a snowy wooden scaffold. Bottom third: his own two bare hands shielding a small burning candle from the wind. Middle: the hem of a dark coat and a long red cloak of a man standing close, his gloved hands trembling on the handle of an axe held low. Top third: the same man's face hidden behind a carved dark wooden lynx mask under a red hood, grey snowy sky, blurred faceless crowd far behind. Cold grey light, the candle is the only warm light. No blood, no text.
```

Dołącz `art_src/hd/bohater/rys/kat_baza_v7.png` jako wzór maski i stroju. Jeśli folderu `art_src/hd/wosk/` nie ma, załóż go. Wynik zapisz w `assets/wosk/`.

Kod:

1. Dopisz `'seventhFlame'` do `waxKeys` i `CARRIED`, a „VII   Oczami Macieja” do `waxNames`.
2. Tam, gdzie po dzwonie wywoływane jest `openWax(4)`, dodaj: `if(TATRY&&!SOURCE&&!practice&&!save.seventhFlame)openWax(7)`.
3. `openWax` i `drawWax` mają dla `id>=5` wspólną gałąź Jury i Pienin. Siódemka potrzebuje własnej. Sprawdź wszystkie warunki `id>=5` i `s.id>=5`.
4. Najpierw widać dłonie i świecę oraz „E  ·  Spójrz w górę”. Po naciśnięciu obraz przesuwa się przez 3,4 s do maski.
5. Potem na dole, każde przez 2,4 s: „Uratowałeś go?”, „Tak.”, „To dobrze.”
6. Nagła czerń na 2 s, jedno uderzenie dzwonu, dopiero wtedy ekran zakończenia.

Odtwarzanie z kapliczki wraca do menu wspomnień. Menu ma pokazać siedem wpisów na dwóch stronach.

**Gotowe, gdy:** wspomnienie pojawia się raz po dzwonie, działa ponownie z kapliczki i nie pokazuje egzekucji. Wspomnienia I–VI działają jak wcześniej.
