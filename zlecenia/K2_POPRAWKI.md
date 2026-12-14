# K2. Poprawki po przeglądzie K1–D3

Claude przejrzał zadania K1, C3, C4 i D1–D3 14.12.2026. Praca jest przyjęta. Zostało osiem poprawek. Zrób je razem, w jednym commicie. Dwie z nich (1 i 2) wynikają z moich wcześniejszych wskazówek.

## 1. Chata jest za mała

Drzwi sięgają Katowi do piersi. Zmień tylko wysokość rysunku chaty ze 104 na 140 jednostek i szerokość z 78 na 105. Środek zostaje na `cottageX`, dół na `surfaceRow(712)`. Warunek widoczności i miejsce przed drzwiami dopasuj do nowej szerokości: drzwi są teraz o 20 jednostek na lewo od `cottageX`. Sprawdziłem, że dach mieści się pod kładkami i nie zasłania urny.

## 2. Pytania Odbicia nie zamrażają Kata

Teraz Kat zastyga na pięć sekund, czasem w powietrzu albo w połowie ciosu, i wygląda to jak zawieszona gra.

W `updatePlay` usuń wiersz `if(SOURCE&&boss?.speaks){ladyStep(boss,dt);return}`. Późniejszy `if(boss?.speaks)return` zostaje. Sprawdziłem to: Kat chodzi i skacze, a w obu kwestiach nikt nie traci zdrowia, nawet gdy stoi w bossie i atakuje.

## 3. Cisza po VIII wspomnieniu

Zaraz po słowach „Twój syn nigdy nie wrócił do domu” Kat staje między Babią Jędzą (444) a Błądnikiem (462) i po kilku sekundach dostaje cios. W `returnFromDiablak`, po `startRun(false)`, usuń z `enemies` wrogów stojących między polami 440 i 470. Przy następnym wczytaniu mają być znowu na swoich miejscach.

## 4. Czuhajster przy kapliczce „Pod Diablakiem”

Po wczytaniu gry przy tej kapliczce (388) Czuhajster z pola 381 trafia stojącego Kata po 1,5 sekundy. Przesuń go na pole 366. Potem wczytaj grę przy tej kapliczce i postój 12 s. Nikt nie może zaatakować.

## 5. Wybór „Źródła Wisły” z własnej próby

Kto zaczyna VIII z menu, gra pod adresem `#zrodlo`. Po ósmym dzwonie menu nadal odpowiada „Najpierw uderz w ósmy dzwon”, bo sprawdza tylko zapis kampanii. W `selectTitle` dla `i===8`:

```js
const here=SOURCE&&save.eighthFlame;
let unlocked=here;
if(!here)try{unlocked=!!JSON.parse(localStorage.getItem(SOURCE_KEY))?.eighthFlame}catch{}
if(!unlocked){sfx.deny();game.deniedIX=true;return}
if(!here){sfx.bell();chapter('#wisla');return}
```

## 6. Grunt na Diablaku

Równa kostka wygląda jak miejska ulica, a to szczyt góry. Nowy obraz `art_src/hd/matka/grunt.png`, 1920×320, wynik `assets/matka/grunt.webp`. Dołącz `diablak.png` jako wzór.

```
Side cross-section of a bare mountain summit ledge, matching the stones in the reference. The top edge is level and runs along the very top of the picture: broken flat granite slabs, thin frozen grass, moss and ash in the cracks. Below, large irregular cracked boulders getting darker, almost black at the bottom. No bricks, no paving stones, no regular pattern, no sky, no text. Oil painting, muted greys and browns, 1920×320.
```

W `ARENY[5]` zastąp `floor:'skala'` własnym obrazem i narysuj go raz, od `-UX` na szerokość `W+38`, żeby przesuwał się razem z areną na telefonie. Wysokość podłogi i walka bez zmian.

## 7. Pisanie imienia

To najważniejsza scena gry, a imię pojawia się samo, gdy pióro stoi w kałamarzu.

1. `wyrok.png`, edycja: `Edit this painting. Remove only the goose quill. The inkwell stays in the same place, open and empty. Everything else stays exactly the same.` Zapisz jako `wyrok_pisanie.png`. Używaj go w krokach 1–3.
2. `pioro.png`, 512×512, przezroczysty, dołącz `wyrok.png`: `The same goose quill as in the reference, alone, diagonal, tip at the lower left corner, feather at the upper right, transparent background, painted style like the reference.`
3. Rysuj pióro o wysokości 62 jednostek, końcówką na brzegu odsłoniętego pisma: x=`UX+188+84*s.ink/6`, y=163. Gdy gracz nie trzyma, pióro jest uniesione o 4 jednostki. W kroku 3 znika w 0,5 s.
4. Podczas pisania, co 0,16 s, cichy szelest: `noise(.07,.035,2600,'bandpass')`. Licz go w `stepVerdict`. Puszczenie go ucisza.
5. Obrazy zmieniają się teraz nagłym cięciem. Na początku kroków 0, 1, 4 i 5 odsłoń kadr z czerni przez 0,5 s. W kroku 6 ciepłe światło ma narastać przez 1,2 s. Czasy tekstów bez zmian.

## 8. Wspomnienia na telefonie

Na szerokim ekranie obraz 480×270 ma po bokach ostre, czarne pasy. Dodaj jedną małą funkcję, która po narysowaniu obrazu wygasza jego lewą i prawą krawędź na 26 jednostkach do koloru `#100d10`. Działa tylko, gdy `UX>0`. Użyj jej wszędzie, gdzie wspomnienie rysuje obraz od `UX` na szerokość 480. Na komputerze nic się nie zmienia.

**Gotowe, gdy:** drzwi chaty są nie niższe niż Kat bez czubka kaptura, w obu pytaniach Odbicia można chodzić, po powrocie z Diablaka przez 12 s nikt nie atakuje, IX wybiera się z `zrodlo.html` zaraz po ósmym dzwonie, a pióro pisze razem z graczem klawiaturą i palcem. `node zlecenia/wzory/test_aren.cjs areny.js` kończy się napisem OK.
