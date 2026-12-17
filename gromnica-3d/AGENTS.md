# Gromnica 3D: prototyp Doliny Watr

Osobna gra w świecie Gromnicy, widok izometryczny 3D. Ten folder nie korzysta z plików gry 2D i można go przenieść do własnego repo. Zasady pracy z autorem: `../AGENTS.md` i `../zlecenia/PROMPT_GROMNICA_IZOMETRYCZNA.md`.

- **Uruchomienie:** serwer w folderze, adres `/gromnica-3d/`. `?dotyk` włącza przyciski telefonu na komputerze.
- **Pliki:** `index.html` (interfejs), `gra.js` (mapa, sterowanie, walka, światło), `kat.js` (model i ruch Kata), `wrogowie.js` (modele i ruch wrogów), `otoczenie.js` (drzewa, skały, budowle, trawa), `modele.js` (narzędzia do brył), `dzwiek/`, `font/`. Three.js 0.170 z sieci (jsdelivr). Po zmianie podnieś `?v=` w `index.html` oraz w importach w `gra.js`, `kat.js`, `wrogowie.js` i `otoczenie.js` (wszędzie ta sama liczba).
- **Mapa:** polany w `SPOT`, ścieżki w `WAYS`. Poza nimi są stoki (`sd()`, `height()`). Stoki od strony kamery są łagodne, żeby nie zasłaniały Kata.
- **Mechaniki:** trzy ciosy, unik z nietykalnością, gromnica (krótko leczy, przytrzymana unosi światło), mrok na wrogach (`veil`), trzy watry, ciernie w bramie, Czuhajster w trzech fazach, powrót do kapliczki po śmierci. Nie ma parowania, bloku, popiołu, zapisu ani pada.
- **Test:** na localhost jest `window.g3`. `test/bot.js` daje `bot(true)`, który przechodzi całość.

## Stan prac

**Od 17.12.2026 grę rozwijamy w Godocie: `../gromnica-godot/AGENTS.md`.** Ten folder jest wzorem ruchu, walki, mapy i modeli. Nie dodawaj tu nowych rzeczy bez prośby autora.

### Przekazanie 2026-12-17 (Claude)
**Decyzja autora:** na razie skupiamy się na PC, telefon nie jest tak ważny. Sprawdzaj przede wszystkim komputer (klawiatura i mysz, duże okno). Dotyk zostaje w grze, ale nie jest teraz priorytetem i nie wymaga testu przy każdej zmianie.

**Gdzie jesteśmy:** Dolina Watr jest grywalna od początku do końca. Kat, czterej wrogowie i otoczenie mają nowe modele według wzorów z gry 2D. Autor prosił o nie po kolei; nowych wrogów i otoczenia jeszcze nie ocenił po zagraniu.

**Następny krok wybiera autor.** Pomysły, na które jeszcze nie ma zgody: pad, parowanie i blok, popiół i zapis, ostrzejszy obraz na PC (lepsze cienie, poświata ognia), druga kraina. Balansu nie zmieniaj bez zgody.

**Niesprawdzone:** trudność dla człowieka, dźwięk ze słuchu, prawdziwy telefon.

**Do wiedzy:** panel przeglądarki w aplikacji potrafi odświeżać obraz tylko 3 razy na sekundę, także przy starej wersji. Płynność mierz czasem klatki (`g3.tick` i `readPixels`), nie liczbą klatek w panelu. Bota puszczaj po 20 razy, bo przy 5 wyniki mocno skaczą.

**Czeka lokalnie, bez zgody na wysłanie:** commit 2967642 (dopisek o muzyce w README, gałęzie `codex/final` i `proba/swiatlo`) i 821f07f (próba światła w grze 2D, `proba/swiatlo`).

### 2026-12-17 (Claude): nowe otoczenie
Wszystko według wzorów Połonin z gry 2D, w `otoczenie.js`: jodły z gałęzi, rdzawe i gięte wiatrem buki z liści, uschłe drzewa, krzaki, omszałe łupki, złota trawa z kłosami, paprocie, trzciny, liście pod bukami, koliba z bali z dachem z dranic, krzyż o trzech ramionach z ręcznikiem, kapliczka z Frasobliwym, watra, płoty i ciernie. Nowe przy kolibach: mielerz i stos drewna (mają kolizję). Nowa faktura ziemi i potok z nurtem, pianą i odblaskiem ognia. Drzewa, które zasłoniłyby ścieżkę od strony kamery, zastępują niskie krzaki, a ziemia ma „okienko” wokół Kata (`cut:2.4`). Rośliny są dzielone na kwadraty 24×24 (`place()`), więc karta rysuje tylko te w kadrze: na dotyku ok. 350 zamiast 460 tys. trójkątów, za to 70–120 zamiast 45–70 wywołań; czas klatki na komputerze podobny. Bot: 20 na 20, średnio 1,35 zgonu, jak przedtem. Podgląd: `places()` w `test/podglad.js`. Nie sprawdzono: prawdziwy telefon.

### 2026-12-17 (Claude): nowi wrogowie
Cztery modele według wzorów z gry 2D w `wrogowie.js`: Błędnik (latający kłąb korzeni z dzwonkiem), martwy owczarz (kożuch, trąbita, kij i pochodnia), Wypalony (chudy, boso, żar w pęknięciach, bije rękami), Czuhajster (siwa sierść, wyrwany pień, bez rogów). Łokcie, kolana, własny chód i pozy ciosów (`POSE`, `poseFoe`; Błędnik osobno w `poseRoots`). Statystyki, zasięgi i czasy bez zmian. Śmierć: postać klęka i rozsypuje się w popiół. Porównanie ze starymi modelami, po 20 przejść bota: 20/20 ukończone w obu, średnio 1,05 zgonu teraz i 1,35 przedtem, wszystkie przy Czuhajstrze; czas klatki taki sam. Podgląd: `foeShots()` i `fightShots()` w `test/podglad.js`. Nie sprawdzono: prawdziwy telefon.

### 2026-12-17 (Claude): nowy Kat
Model według wzoru z gry 2D (`assets/hd/rys_wzor.webp`): rysi kaptur, drewniana półmaska, siwa broda, rysie futro w cętki, zszywany kożuch, ręcznik z haftem, dzwonek i bursztyny, tarcza na plecach, latarnia w lewej ręce. Stawy w łokciach i kolanach, kożuch z ośmiu falujących płatów, nowe pozy ciosów (`SW` w `kat.js`). Kamera bliżej o około 14%, światło na Kacie miękko ograniczone (`soft`), ślad topora zanika. Zasięg, obrażenia i czasy ciosów bez zmian. Bot: 5 na 5, 0–1 zgon. Podgląd z bliska: `test/podglad.js`. Nie sprawdzono: prawdziwy telefon.

### 2026-12-17 (Claude)
Pierwszy grywalny prototyp. Bot przeszedł całość 5 razy na 5, w 1:21–2:29, z 0–1 zgonem. Sprawdzone klawisze i dotyk (udawane zdarzenia, 844×390). Nie sprawdzono: prawdziwy telefon, dźwięk ze słuchu, trudność dla człowieka. Autor zagrał na komputerze i ocenił: świetny feeling, mimo że to proste bryły. Praca na gałęzi `gromnica-3d`.
