# C. Rozdział VIII: Matka Niepogody

Mapa Źródła Wisły (`SOURCE`, strona `zrodlo.html`) staje się dwoma rozdziałami. VIII to pola 0–636: Rysy, Orawa, Babia Góra, Diablak i Żywiec. IX to pola 637–899: Barania Góra i źródło. Adres, zapis i układ mapy się nie zmieniają.

## C1. Podział na rozdziały

1. `waxKeys` i `CARRIED`: dodaj `eighthFlame`, `ninthFlame`, `tenthFlame`. `waxNames`: „VIII   Twarz szeptuchy”, „IX   Własną ręką”, „X   Oddech”.
2. `regions`: ostatni wpis „Źródło Wisły” zastąp dwoma: „Matka Niepogody”, „Źródło Wisły”. Do `roman` dopisz „IX”.
3. Miniatury w `selectTitle`: dla Źródła zostaje `kraina6`, dla Matki Niepogody użyj `assets/zrodlo/szlak3.webp`.
4. `regionIndex` dla `SOURCE`: 8, gdy `save.eighthFlame`, inaczej 7.
5. Menu rozdziałów: „Matka Niepogody” działa tak jak dotąd „Źródło Wisły”. „Źródło Wisły” otwiera `#wisla` tylko wtedy, gdy zapis `SOURCE_KEY` ma `eighthFlame`. W innym razie `sfx.deny()` i napis „Najpierw uderz w ósmy dzwon” na dole menu. Nie twórz nowego adresu.
6. Lista ma dziewięć krain, a dojdzie dziesiąta. W `drawTitleMenu` zmień odstęp wierszy z 21 na 17, pierwszy wiersz na y=62, wysokość pól dotyku na 17. „Wróć” zostaje na 239.
7. Po przekroczeniu pola 637, gdy `save.eighthFlame`, jeden raz (`save.ninthSeen`) duży napis „Źródło Wisły”, pod nim „Rozdział IX”.
8. Teksty końca dla `SOURCE`: „Dziewiąty dzwon”, po bossie „Uderz w dziewiąty dzwon.”, „Koniec dziewiątego rozdziału”. Na końcu Tatr: „VIII  ·  Matka Niepogody”.
9. Zaktualizuj nazwy w `README.md` i `CZYTAJ.md`.

**Gotowe, gdy:** stary zapis Źródła wczytuje się w tym samym miejscu i z tym samym popiołem, a menu mieści się na telefonie.

## C2. Obrazy

Folder `art_src/hd/matka/`, wynik `assets/matka/`.

`diablak.png`:

```
[WSPÓLNY POCZĄTEK] The bare stony summit of Babia Góra during a violent storm. Broken granite slabs, twisted dwarf pines bent by wind, ragged cloths and wooden amulets tied to leaning poles, a cold ring of stones with a dead bonfire. Far below, tiny lights of a valley town. Torn clouds circle around the black sun. The lower part is a level stony ledge.
```

`matka_ruch.png`:

```
[ARKUSZ] An old Beskid highland whisperer woman, the Mother of Foul Weather. Tall and thin, long grey braids blown by wind, dark layered wool skirts, sheepskin vest, a necklace of small bones, dried herbs and candle stubs, a crooked staff with a bundle of raven feathers. Her face is always in the shadow of a fringed headscarf, only the chin is visible. Poses: 1 standing with staff; 2 staff raised; 3 both arms lifted to the sky; 4 pointing forward; 5 staggering back; 6 sitting on the ground with the staff beside her.
```

`matka_walka.png`, dołącz `matka_ruch.png`:

```
[ARKUSZ] The same woman as in the reference. Poses: 1 staff drawn back; 2 wide staff strike to the left; 3 crouching and marking the ground with a finger; 4 calling the wind with an open shawl; 5 turning into ravens at the edges of her silhouette; 6 whispering with a finger to her lips.
```

`blyskawica.png`, 1024×512, przezroczysty, 4 komórki 256×512:

```
Four animation frames of a narrow vertical bolt of pale violet and white lightning with black raven feathers, touching the bottom edge of each cell, transparent background, painted style like the reference.
```

Obrazy wspomnienia, folder `art_src/hd/wosk/`, wynik `assets/wosk/`.

`szeptucha.png`:

```
[WSPÓLNY POCZĄTEK] Interior of a herbalist's hut at night. An old woman sits across a low table, pouring melted wax from many candle stubs into one mould. Her face is hidden in deep shadow under a fringed headscarf. On the table burns one protected flame in an iron lantern. The viewer sits opposite, only his two hands are visible, palms up.
```

`szeptucha_twarz.png`, edycja poprzedniego:

```
Edit this painting. Everything stays the same, but the lantern light now falls on the old woman's face: very old, tired, gentle, with compassionate eyes.
```

**Gotowe, gdy:** autor zatwierdzi wygląd Matki. Nie zaczynaj C3 przed jego zgodą.

## C3. Walka na Diablaku

1. `arena()` ma działać także poza Jurą i Pieninami: `const arena=()=>echoRoom?.arena`. Przejrzyj wszystkie miejsca, które używają `arena()`.
2. W `highStep` dla `SOURCE`: gdy `!practice&&!save.eighthFlame`, postać żyje, nie trwa zgromadzenie i `pcx()` jest między `433*TS` a `452*TS`, wywołaj `enterPassage(5)`. Zapisy stojące już dalej na wschodzie grają normalnie. Do walki mogą wrócić z kapliczki „Pod Diablakiem”.
3. Dane aren zbierz w jedną tablicę `ARENY` o kluczach 3 (Kantor), 4 (Flisak) i 5 (Matka): tytuł, tło, arkusze, rodzaj pojedynku, podłoga, napisy. `enterPassage`, `passageStep`, `passageDraw` i `passageHint` czytają z niej. Nie dopisuj kolejnych warunków `pieniny?…`.
4. Zwycięstwo na arenie 5 nie może ustawić `save.bossDead` ani przenieść gracza na pole 856, bo tam stoi już Odbicie. Zakończenie tej walki opisuje C4.
5. Pojedynek: `createDuel('matka')`. Tytuł „Matka Niepogody”. Podłoga: kamień z tekstury `skala`.

| ruch | zapowiedź i cios | napis |
| --- | --- | --- |
| kostur | `matka_walka` 1, cios 2 | „Uniosła kostur  ·  Paruj” |
| klatwa | `matka_walka` 3, fioletowy krąg w `d.marks` | „Zejdź z kręgu” |
| burza | `matka_walka` 3, trzy kręgi w `d.marks` | „Stań między kręgami” |
| wiatr | `matka_walka` 4, smugi pyłu od strony fali | „Wiatr z lewej  ·  Przeskocz” albo „Wiatr z prawej  ·  Przeskocz” |
| sabat | `matka_walka` 6 na trzech miejscach z `d.twins` | „Płomień zna prawdziwą” |

6. Kręgi na ziemi mają szerokość rażenia, czyli 36 jednostek. Uderzenie w stanie `strike` to klatki `blyskawica`.
7. Sabat trwa 3,2 s. Trzy jednakowe postacie stoją na miejscach z `d.twins`. Tylko pod tą o numerze `d.real` gromnica rzuca ciepłe światło. Pozostałe nie mają cienia. Trafienie prawdziwej przerywa czar i ogłusza, robi to już `d.hurt`. Trafienie odbicia pokazuje rozsypujące się kruki i nic nie zmienia. Po 3,2 s wszystkie uderzają nisko przy ziemi, można to przeskoczyć.
8. Pierwsze wejście (`save.matkaHeard`): 4,5 s bez walki i słowa „Idź za dzwonami. I nie pozwól jej zgasnąć.” To te same słowa co przy przebudzeniu. Nie dodawaj wyjaśnienia.
9. Stan `phase`: „Na Diablaku zebrał się sabat”.

**Gotowe, gdy:** wygrana bez nietykalności, widać wszystkie pięć ruchów, a Kantor i Flisak nadal działają.

## C4. Ósmy dzwon i VIII wspomnienie

1. Po walce Matka siedzi (`matka_ruch` 6). Po prawej, przy x=438, zamiast światła stoi dzwon z rysunku używanego w `drawBell`. Napis „E  ·  Uderz w ósmy dzwon”.
2. Dzwon uruchamia `openWax(8)`. Obraz `szeptucha` i „E  ·  Unieś gromnicę”. Przez 1,6 s przenika w `szeptucha_twarz`. Potem:
   - „Przyniosłeś mi ich wszystkich, Mrokowidzie. W wosku.” przez 3,2 s;
   - „Zabrałam ból. Pamięć poszła za nim.” przez 3,2 s;
   - „Twój syn nigdy nie wrócił do domu.” przez 4 s, w ciszy.
3. Po wspomnieniu: 1200 popiołu, zapis, powrót na szlak na pole 454 z tym samym zdrowiem i świecami. Bez ekranu końca rozdziału i bez zmiany adresu. `stepWax` kończy się teraz zawsze przejściem do stanu `ending`, więc dodaj pole `waxScene.after` z funkcją powrotu. Użyje go też E3.
4. Los syna nie pada nigdzie indziej przed tym miejscem.

**Gotowe, gdy:** po odświeżeniu strony Matka się nie pojawia, wspomnienie jest w menu kapliczki, a droga do Żywca jest otwarta.
