# A. Jura i Pieniny

Strony do testu: `jura.html` i `pieniny.html`. Obrazy: `art_src/hd/jura/`, odbudowa `node art_src/hd/jura/pakuj.cjs`, wynik w `assets/jura/`.
W konsoli `gromnica.teleport(851,29)` przenosi pod arenę, a `gromnica.passage` pokazuje jej stan.

## A1. Czarne słońce

Na `ruiny.png` i `sokolica.png` świeci zwykłe, pomarańczowe słońce. Edytuj te obrazy, nie maluj ich od nowa. Dołącz `korony.png`.

```
Edit this painting. Replace the orange setting sun with a black eclipsed sun exactly like the one in the reference image: a solid black disc with a thin pale rim, about three times larger than the current sun, placed slightly higher in the same part of the sky. Change the orange sunset glow to dim ochre and ash light coming from behind the black disc. Keep every tree, rock, ruin, river, cloud shape and the whole composition unchanged.
```

**Gotowe, gdy:** słońce jest czarne, a drzewa i skały są w tym samym miejscu co wcześniej. Sprawdź Jurę w okolicy pola 200, Pieniny w okolicy pola 400 i miniatury obu krain w menu „Wybór rozdziału”.

## A2. Rozłożony list

`list.png` pokazuje zamkniętą kopertę. Po „Rozprostuj list” nic się nie zmienia. Zrób drugi obraz `list_otwarty.png`, edytując pierwszy.

```
Edit this painting. The same two men, same candle, same table, same window and lighting. The sealed envelope is replaced by an unfolded, creased sheet of paper held open in the same two hands. The writing is only soft, unreadable brown strokes. A drop of hardened yellow candle wax is stuck to the lower corner of the sheet. The broken red seal lies on the table. Nothing else changes.
```

W `game.js`:

1. W `openWax`, dla `id===6`, dodaj `waxScene.opened=painting(new Image(),'listOtwarty','assets/jura/list_otwarty.webp')`.
2. W `drawWax`, w gałęzi `waxScene.id>=5`, zaraz po narysowaniu `img`: gdy `letter&&done`, narysuj `opened` w tym samym miejscu z `vctx.globalAlpha=Math.min(1,t/.8)`, potem przywróć 1.

**Gotowe, gdy:** po naciśnięciu list płynnie się rozkłada, a trzy zdania matki pojawiają się tak jak dotąd. Sprawdź też odtwarzanie z kapliczki: „Echa krain”, dalej „Pamięć wosku”.

## A3. Odręczny „Jakub”

To mały Jakub, późniejszy Kat, uczy się pisać swoje imię. Jego rękę prowadzi ojciec. Dotychczasowe teksty sceny zostają.

Teraz `drawWax` pisze imię czcionką Georgia. Zrób `art_src/hd/jura/jakub.png`, 1200×500, przezroczyste tło:

```
The single handwritten word "Jakub" in dark brown iron-gall ink, written slowly by a child whose hand is guided by an adult, with a goose quill. Slightly uneven baseline, thick downstrokes, one small ink blot after the last letter. The letter "k" has an unusual long upper arm that rises high and bends back to the left like a small hook. Transparent background, no paper, no other marks.
```

Sprawdź literę po literze: J-a-k-u-b. Haczyk przy „k” to znak rozpoznawczy pisma Kata. Wróci w IX, w ogonku litery „j” imienia „Maciej”.

1. W `openWax`, dla `id===5`, wczytaj obraz do `waxScene.name`.
2. W `drawWax` usuń blok z `Georgia`. Narysuj obraz tak, żeby lewy górny róg był w punkcie (302, 196), szerokość 92, obrót -0,08.
3. Odsłaniaj go od lewej: wytnij `naturalWidth*p`, gdzie `p=Math.min(1,t/2.6)`.

**Gotowe, gdy:** imię pojawia się na karcie obok pióra, nie wychodzi poza papier, a w `drawWax` nie ma słowa `Georgia`.

## A4. Podłogi aren, fale i zapowiedzi

Trzy nowe pliki w `art_src/hd/jura/`.

`areny.png`, 1920×640, przezroczysty, dwa poziome pasy po 320 px:

```
Two long horizontal floor strips for a side-view game, transparent background, each strip 1920 pixels wide and filling its row. Top strip: cracked old church stone floor slabs seen from the side, soot, ash and tiny embers in the gaps, a burnt hymn book page stuck between stones. Bottom strip: a raft deck of wet round spruce logs seen from the side, tied with thick rope, dark river water just below. The upper edge of each strip is level and straight so a character can stand on it. Painted style like the reference.
```

`fale.png`, 1536×512, przezroczysty, dwa rzędy po 6 klatek, komórka 256×256:

```
Sprite sheet, 6 columns and 2 rows, transparent background, every wave moves to the RIGHT and touches the bottom edge of its cell. Top row: six animation frames of a low crest of grey ash with glowing embers and torn burnt hymn book pages. Bottom row: six animation frames of a low foaming river wave, dark green water with white spray. Same size in every frame, about as wide as it is high. Painted style like the reference.
```

`zapowiedz.png`, 1024×256, przezroczysty, 4 komórki: dwie kartki śpiewnika w locie, dwa rozbryzgi wody.

Kod:

1. W `enterPassage` wczytaj te obrazy do `echoRoom`.
2. W `passageDraw` zamiast `ledge(0,224,480,…)` narysuj właściwy pas od `-UX` do `480+UX`. Jego górna krawędź leży na y=224. Pod spodem ciemny prostokąt do `H`.
3. Falę rysuj w miejscu dawnego trójkąta: szerokość 52, wysokość 40, dół na 226, klatka `Math.floor(r.t*12)%6`, odbicie przez `scale(w.dir,1)`. Jeśli `r.t` się zeruje, dodaj osobny licznik czasu sceny.
4. Zapowiedź: przy krawędzi, od której przyjdzie fala, unosi się 5 kart albo rozbryzgów, od y=224 do y=130.
5. Trafienia i prędkości fal bez zmian.
6. Wnętrze klasztoru na szlaku Jury to pola 758–895. W `groundOf` dodaj tam rodzaj podłoża `posadzka` z kamiennych płyt i nie rysuj na nim trawy ani kępek. Reszta Jury bez zmian.

**Gotowe, gdy:** na arenach nie ma jednolitych kształtów, a ze zrzutu widać, z której strony nadejdzie fala. Sprawdź pole 780 na szlaku Jury.

## A5. Walka z Kantorem

Logika jest gotowa i przetestowana: `zlecenia/wzory/areny.js`. Nie pisz jej od nowa i nie zmieniaj liczb.

1. Skopiuj plik do katalogu głównego jako `areny.js`. W `index.html` wczytaj go przed `game.js`. Uruchom `node zlecenia/wzory/test_aren.cjs areny.js`. Ostatnia linia ma brzmieć OK.
2. W `enterPassage` zastąp pola `hp`, `t`, `period`, `cast`, `dir`, `waves` i `lock` jednym: `duel:createDuel(pieniny?'flisak':'kantor')`. Zostaw `reading` i `struck`. Funkcje `riverPeriod` i dawny kod fal usuń.
3. Wszędzie, gdzie było `echoRoom.hp` albo `r.hp`, czytaj `duel.hp`: `chooseMusic`, `passageStep`, `passageDraw`, `passageHint`, `window.gromnica`.
4. W `passageStep`, gdy przeciwnik żyje:

```js
const d=r.duel;
for(const b of d.step(dt,player)){
  if(!aabb(b,player))continue;
  const res=hitPlayer(b.dmg,b.from,b.parry);
  if(res)d.landed(b.id);
  if(res==='parry'){d.parried();parryFx()}
}
if(d.push&&pAlive())player.x=clamp(player.x+d.push*dt,0,468);
if(!player.hitbox)r.struck=false;
else if(!r.struck&&aabb(player.hitbox,d.body())){
  r.struck=true;
  const counter=d.stun>0&&d.riposte;      // kontra po parowaniu
  const n=d.hurt(player.hitbox.dmg);
  shake(counter?6:2);sfx.hit(counter);
  if(counter)float(d.x,130,'KONTRA '+n,'#ffd070');
  if(!d.hp)sfx.bell();
}
```

5. `parryFx()` to błysk, iskry, dźwięk i napis „SPAROWANO”. Wydziel je z istniejącej funkcji `parried(e)` i wywołuj z obu miejsc. Razem z nimi przenieś zmianę stanu gracza na `guard` albo `idle`.
6. Kontra ma dawać to samo co u innych bossów: 15 wytrzymałości, a z relikwią `leaf` 8 zdrowia.
7. Rysowanie według `d.state` i `d.move`, miejsce `d.x`, zwrot `d.dir`, pozy z `kantor_ruch` liczone od 0:

| stan | poza | co jeszcze |
| --- | --- | --- |
| rest, close, recover, phase | 0 | podczas `close` sunie powoli |
| warn: fala, echo | 1, od połowy 2 | karty przy krawędzi: `d.side>0` z lewej, inaczej z prawej |
| warn: chor | 2 | trzy duchy wstają w stallach po tej samej stronie, co 0,3 s |
| warn: stula | 1 | stuła żarzy się, cienka linia zasięgu 64 przy podłodze |
| warn: sciana | 2 | pięć duchów na miejscach, szósty brakuje |
| strike | 3 | |
| stun | 4 | |
| done | 5 | |

   Kierunek fali: strona `d.side` odwraca się na początku zapowiedzi, więc w `warn` jest już właściwa.
8. Ściana chóru: sześć miejsc po 80 jednostek. Duchy stoją wszędzie poza miejscem numer `d.gap`. Nad przerwą świeci ciepły krąg (`addLight`, promień 60), na podłodze leży otwarty śpiewnik. Duch to postać z `chorzysta.webp`, druga komórka, krycie 0,55.
9. Napis pod paskiem zdrowia:

| ruch | napis |
| --- | --- |
| fala, echo, chor | „Popiół z lewej  ·  Przeskocz” albo „Popiół z prawej  ·  Przeskocz” |
| stula | „Uniósł stułę  ·  Paruj” |
| sciana | „Jedno miejsce w chórze jest puste” |
| inne | pusto |

10. Pierwsze wejście na arenę (`save.kantorHeard`): przez 4 s nie wywołuj `d.step`, na środku widać „Mrokowidzie, ty wiesz, jak długo człowiek czeka na pozwolenie”. Przy kolejnych próbach tego nie pokazuj.
11. Stan `phase`: napis „Spod posadzki odpowiedział chór”.

**Gotowe, gdy:** wygrałeś z klawiatury bez nietykalności, widziałeś każdy z pięciu ruchów, parowanie ogłusza, a śmierć wraca na początek areny. Zapisz czas i liczbę prób. Flisak też już działa na nowej logice, na razie ze starymi pozami.

## A6. Walka z Flisakiem

Ten sam kod, dane `flisak`. Nowy arkusz `art_src/hd/jura/flisak_walka.png`. Dołącz `flisak_ruch.png`.

```
[ARKUSZ] The same old raftsman as in the reference, same clothes, hat, size and painting style. Poses: 1 pole pulled back for a thrust; 2 long forward thrust with the pole held level at chest height; 3 crouched with the pole drawn low to the side; 4 wide low sweep of the pole just above the ground; 5 pushing off the raft with the pole while gliding sideways; 6 leaning on the pole, calling the river with a raised hand.
```

Nazwa pliku nie kończy się na `_ruch.png`, więc `pakuj.cjs` nie wytnie z niego tła.

| ruch | zapowiedź | cios | napis |
| --- | --- | --- | --- |
| pchniecie | poza 1 | poza 2 | „Cofnął żerdź  ·  Paruj” |
| zamach | poza 3 | poza 4 | „Zamach nisko  ·  Przeskocz” |
| nurt | poza 6 | poza 6 | „Fala z lewej  ·  Przeskocz” albo „Fala z prawej  ·  Przeskocz” |
| brzegi | poza 6 | poza 6 | jak `nurt`, dodaj „  ·  Druga z naprzeciwka” |
| prad | poza 6, smugi wody | poza 6 | „Nurt znosi w prawo”, gdy `d.side>0`, inaczej „Nurt znosi w lewo” |
| stan cross | poza 5 | | pusto |

Odpoczynek, ogłuszenie i koniec z dawnego arkusza `flisak_ruch`. Tratwa w rysowaniu kołysze się o 1,5 jednostki. Kolizje się nie ruszają.
Stan `phase`: napis „Oba brzegi ciągną do siebie”.

**Gotowe, gdy:** jak w A5, sprawdzone także dotykiem na 844×390. Przyciski nie mogą zasłaniać Flisaka na prawym stanowisku (x=370). Jeśli zasłaniają, przesuń kamerę sceny, nie stanowisko.

## A7. Pieśń bez ostatniej nuty

Ta melodia wróci w finale. Dodaj w `game.js` jedną stałą:

```js
const SONG=[[69,72,74,76,74,72,71,69],[69,71,72,74,72,71,69,67],[65,69,72,71,69,67,65,64],[64,67,69,72,71,68]];
// brakująca ostatnia nuta to 69, w finale razem z 57, 64 i 73
```

Nuta n ma częstotliwość `440*2**((n-69)/12)`. Graj przez `tone(f,.95,'triangle',.05)` i oktawę niżej `tone(f/2,1.1,'sine',.03)`. Nuta co 0,62 s, między wersami 0,5 s przerwy. Odstępy licz w `passageStep`, nie przez `setTimeout`.

- Kantor nuci kolejne wersy w stanach `rest` i `close`. Gdy zaczyna zapowiedź ataku, milknie.
- Po zwycięstwie, gdy gracz otwiera śpiewnik, brzmi czwarty wers i urywa się na 68. Potem 1,5 s ciszy. Napis pozostaje: „Ostatnia karta wypalona.”
- Nie dogrywaj brakującej nuty nigdzie przed zadaniem E5.

**Gotowe, gdy:** melodia nie nakłada się sama na siebie po śmierci i ponownym wejściu, a przy wyciszonej grze nic się nie psuje.
