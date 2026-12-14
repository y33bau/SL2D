# D. Rozdział IX: Źródło Wisły

Strona do testu: `zrodlo.html`. W konsoli `gromnica.teleport(708,19)` stawia przy chacie, `gromnica.teleport(816,30)` uruchamia Odbicie.

## D1. Chata z ciemnym oknem

Po drodze stoi chata matki Macieja. Nikt nie otwiera. W epilogu w tym oknie zapali się światło.

`art_src/hd/zrodlo/chata.png`, 1536×1024, przezroczysty, dwie komórki obok siebie:

```
Side view of a small old highlander cottage made of dark logs, steep shingled roof covered with ash, one small window to the right of a low door, a bench under the window, three dried herb bundles. Two versions side by side with identical shape and position: left with a completely dark window, right with warm candlelight in the window and one candle standing on the sill. Transparent background, the bottom of the logs lies on the lower edge of the picture. Painted style like the reference.
```

W `art_src/hd/zrodlo/pakuj.cjs`, na końcu funkcji `build`, dopisz zapis `chata.png` do `assets/zrodlo/chata.webp` z zachowaną przezroczystością.

1. Chata stoi na polu 712, dół na `surfaceRow(712)`, wysokość 140 jednostek (poprawione w K2). Grunt jest tam równy od pola 705 do 719. Nad nim, na wierszach 10 i 11, są kładki. Dach nie może ich zasłaniać.
2. Wiślanicę z pola 701 przesuń na 694.
3. Przy drzwiach, do 22 jednostek od nich: „E  ·  Zapukaj”. Trzy puknięcia co 0,28 s: `tone(114,.14,'sine',.2,.55,opóźnienie)`. Po 2 s ciszy napis „Nikt nie otworzył.” Zapisz `save.knocked`.
4. Można pukać ponownie. Nic więcej się nie dzieje.

**Gotowe, gdy:** chata nie zasłania urny, kładek ani wroga, a w oknie jest ciemno.

## D2. Trzy pytania Odbicia

Pierwsza kwestia z pauzą już działa (`save.heard`, `b.speaks` w `ladyStep`). Dodaj następną tym samym sposobem.

1. Przy wejściu w drugą fazę, tylko za pierwszym razem (`save.heardTwice`): „Ile razy jeszcze powiesz sobie, że nie miałeś wyboru?”, `game.banner.hold=true`, walka rusza po 5,2 s.
2. Kolejne próby zachowują dotychczasowy napis „Drugi brzeg” i czas 1,85 s.
3. W Próbach bossów kwestii nie ma.
4. Znak przy polu 875 pokazuje się dopiero, gdy `save.ninthFlame`. Teraz pokazuje się po śmierci bossa.
5. Na ekranie końca zostaje jeden tekst: „Woda oddała mu twarz.” Usuń oba dawne warianty dla `SOURCE`.

**Gotowe, gdy:** obie kwestie widać w całości ponad 3 s i w tym czasie nic nie zadaje obrażeń.

## D3. IX wspomnienie: własną ręką

Najważniejsza scena gry. Bez pośpiechu i bez komentarza. `openWax(9)` po dziewiątym dzwonie, gdy `SOURCE&&!practice&&!save.ninthFlame`.

Obrazy w `art_src/hd/wosk/`, wynik `assets/wosk/`.

`wyrok.png`:

```
[WSPÓLNY POCZĄTEK] Close view of a wooden table at night. A parchment death sentence lies flat in the middle, filled with soft unreadable lines of brown writing, a judge's flourish signature at the bottom, a wax seal with a cracked bell. In the middle of the parchment one empty line. A goose quill in an inkwell on the right. Across the table the dark sleeves of a monk, his hands folded. One candle on the left.
```

`maciej_podpis.png`, 1200×500, przezroczysty, dołącz `art_src/hd/jura/jakub.png`:

```
The single handwritten word "Maciej" in dark brown iron-gall ink, written with a goose quill by the same adult hand as in the reference. Same slant, same thick downstrokes, and the tail of the final "j" is unusually long and ends in exactly the same small hook, curled down and inward, as the long upper arm of the letter "k" in the reference. The line trembles slightly. Transparent background, no paper, no other marks.
```

Sprawdź litery: M-a-c-i-e-j.

`prosba.png`, dołącz `szafot_maciej.png`:

```
[WSPÓLNY POCZĄTEK] Close view on a snowy wooden scaffold: the bare hands of a kneeling man pass a small burning candle into the gloved hands of a man in a red cloak. Faces are not visible. Snow falls. The candle is the only warm light.
```

Przebieg, pole `s.step`:

| krok | obraz | tekst i gest |
| --- | --- | --- |
| 0 | istniejący `mnich.webp`, górna część z twarzą | „Jedno imię, Jakubie. Tyle kosztuje życie twojego dziecka.” przez 4 s |
| 1 | `wyrok` | „Przytrzymaj E  ·  Pisz”, na dotyku „Przytrzymaj palec  ·  Pisz” |
| 2 | imię odsłania się od lewej na pustej linii, razem 6 s trzymania | puszczenie zatrzymuje pióro, niczego nie cofa i nie karze. Po 2 s bez trzymania napis wraca |
| 3 | gotowe imię | 3 s ciszy, jedno uderzenie dzwonu |
| 4 | `prosba` | „Jakubie… oddaj matce moją gromnicę.” przez 3,2 s, potem „Będzie czekała w oknie.” przez 3,2 s |
| 5 | tło areny Odbicia | „To ja dopisałem jego imię.” przez 4 s |
| 6 | to samo, ciepłe światło na środku | „Jakubie… ona wciąż czeka.” przez 3,5 s |

Przytrzymanie: jedna funkcja, używana tu i w E5.

```js
let fingerDown=false;
view.addEventListener('pointerdown',()=>{fingerDown=true});
for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>{fingerDown=false});
addEventListener('blur',()=>{fingerDown=false});
const holding=()=>fingerDown||held('interact')||held('attack')||held('jump');
```

W stanie `wax` przyciski dotykowe są ukryte, więc palec trafia w obraz. Sprawdź to w emulacji.

Esc nie pomija tej sceny za pierwszym razem. Przy odtwarzaniu z kapliczki pomija.

Po scenie ekran „Dziewiąty dzwon” i przycisk „Wejdź do źródła”. Dopóki E1 nie jest gotowe, wraca do menu tak jak teraz.

**Gotowe, gdy:** imię da się napisać klawiaturą, padem, myszą i palcem, a przerwanie pisania działa. Wyszukaj w `game.js` słowa „dopisał”. Przed tą sceną gracz może je zobaczyć tylko w pytaniu Odbicia.
