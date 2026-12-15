# Plan po audycie z 16.12.2026

Plan napisał Claude na podstawie `zlecenia/AUDYT_2026-12-16.md`. Zadania idą w kolejności tabeli. Robimy jedno naraz i po każdym czekamy na „dalej” autora. Zasady pracy, testu i zapisu w `AGENTS.md` są takie jak w `00_START.md`.

Punkt 1 audytu jest zrobiony. Gałąź `claude/sl2d-setup-fa326d` (nowe tła Żupy i Kniei, propozycje muzyki) jest scalona z `codex/final` w 6aac17f. Autor sprawdza ją sam.

## Kolejność

| Nr | Zadanie | Kto | Czas | Stan |
| --- | --- | --- | --- | --- |
| H1 | Wysłanie scalenia na GitHub | Claude, po zgodzie autora | 1 min | czeka na zgodę |
| H2 | Zabezpieczenie repo | Claude | 15 min | do zrobienia |
| H3 | Pomiar trudności nowych bossów | Claude | długi test, za zgodą | do zrobienia |
| H4 | Kopia zapisu i ochrona przed skasowaniem | Claude | 1 sesja | do zrobienia |
| H5 | Wybór rozdziału bez zdradzania fabuły | Codex lub Claude | 1 sesja | do zrobienia |
| H6 | Telefon: kamera, czcionka, teksty | Claude | 1 sesja | do zrobienia |
| H7 | Ustawienia: głośność, drżenie, błyski, spowolnienie | Codex lub Claude | 1 sesja | do zrobienia |
| H8 | Czytelność walki | Claude, decyzja autora | 1 sesja | do zrobienia |
| H9 | Dokumenty | Claude | 1 sesja | do zrobienia |
| H10 | Księga dróg i Próby bossów | Codex | 1 sesja | do zrobienia |
| H11 | Drobne poprawki | Codex | krótko | do zrobienia |
| G3 | Wydanie 1.0 (`07_ZAMKNIECIE.md`) | Claude | | po H1–H11 |

Po wydaniu: P1–P6 na końcu pliku.

---

## H1. Wysłanie scalenia na GitHub

**Po co:** na GitHubie nie ma jeszcze nowych teł Żupy i Kniei.

**Rozwiązanie:**
1. `git fetch`. Sprawdź, czy na `origin/main` nie ma nowych commitów.
2. `git push origin codex/final`.
3. `git push origin codex/final:main`.

Tylko po słowie autora „wyślij”.

**Gotowe, gdy:** `git ls-remote origin` pokazuje ten sam commit dla `main` i `codex/final` co lokalnie.

---

## H2. Zabezpieczenie repo

**Po co:** w folderze leżą ok. 2 GB materiałów (Gemini, Muzyka z plikami .exe), których git nie pomija. Jedno `git add .` zablokuje wysyłkę na GitHub. Folder `.git` ma 1,84 GB luźnych plików.

**Rozwiązanie:**
1. Dopisz do `.gitignore` (zostaw istniejące `/zrzuty/`):
   ```
   /Bossy Gemini/
   /Efekty Bossów - Gemini/
   /Efekty Wrogów - Gemini/
   /Kat Gemini/
   /Moby Gemini/
   /Tła Gemini/
   /Muzyka/
   /Podglad-Gromnica-HD/
   /Podglad-Gromnica-Zupa/
   /.claude/
   *.exe
   ```
2. Usuń pusty katalog `Nowy folder`. Najpierw sprawdź, że jest pusty.
3. Ustaw lokalny `main` na wersję z GitHuba: `git branch -f main origin/main`. Nie rób tego, gdy jesteś na `main`.
4. Spakuj historię: `git gc`. Może potrwać kilka minut. Nic nie usuwa z historii.
5. Nieśledzone szkice w `art_src` zostają, jak są. O nich decyduje autor.

**Gotowe, gdy:**
- `git status` nie pokazuje folderów z punktu 1;
- `git count-objects -vH` pokazuje kilkaset MB zamiast 1,84 GB;
- gra startuje bez zmian.

---

## H3. Pomiar trudności nowych bossów

**Po co:**
- 15.12 ośmiu bossów dostało całkiem nowe ruchy (arkusze Gemini), a liczby w `PRZEJSCIE.md` dotyczą starych walk.
- Matki i Flisaka nikt nie oglądał w grze po zmianie.
- To największe ryzyko dla rozgrywki.

**Rozwiązanie:**
1. Zapisz w repo automat `tools/test/nowicjusz.js`, wklejany do strony gry przez narzędzie przeglądarki. Dawny automat był tylko w folderze tymczasowym. Profil nowicjusza, jak w G2:
   - paruje co piąty cios, który da się sparować;
   - co trzeci atak przegapia, czyli nic nie robi;
   - na resztę robi unik w chwili zapowiedzi;
   - leczy się poniżej 35% PŻ, jeśli ma gromnicę;
   - atakuje, gdy boss stoi po ciosie.
2. Postać: ulepszenia, na które starcza popiołu w danym rozdziale (tabela w `PRZEJSCIE.md`).
3. Każdy boss 20 walk przez `index.html?proba=1…`. Kantor, Flisak i Matka dodatkowo przez `node zlecenia/wzory/test_aren.cjs areny.js`.
4. Jedna przeglądarka naraz. Po teście zamknij wszystkie jej procesy i serwer. To dłuższy test, więc najpierw zapytaj autora.
5. Cele dla nowicjusza (wygrane na 20):

   | Boss | Cel |
   | --- | --- |
   | Strzyga | 15–20 |
   | Słona Wdowa | 13–18 |
   | Leszy, Pani Połonin | 12–17 |
   | Kantor, Flisak, Gazda, Matka | 12–17 |
   | Odbicie | 6–10 (ostatnia walka) |

6. **Gdy wynik jest poniżej celu:**
   - najpierw obrażenia bossa −10%;
   - potem zdrowie −10%;
   - najwyżej dwa kroki.

   **Gdy wynik to 20/20 i walka trwa poniżej 35 s:** zdrowie +10%. Zapowiedzi ciosów nie skracaj.
7. Matka i Flisak: zrzut każdego z 12 ruchów obok Kata (`gromnica.teleport`, wymuszenie ruchu). Sprawdź, czy ruch widać i czy zapowiedź jest przed ciosem.
8. Nową tabelę wpisz na górę `PRZEJSCIE.md` jako „Czwarta zmiana”.

**Gotowe, gdy:** każdy boss mieści się w celu, tabela jest w `PRZEJSCIE.md`, a autor zagrał co najmniej ze Strzygą i Odbiciem i potwierdził odczucie.

---

## H4. Kopia zapisu i ochrona przed skasowaniem

**Po co:**
- Cały postęp jest tylko w pamięci przeglądarki.
- Safari na iPhonie kasuje dane strony po 7 dniach bez wizyty, jeśli gra nie jest dodana do ekranu początkowego.
- Wyczyszczenie danych przeglądarki kasuje kampanię.

**Rozwiązanie:**
1. **Prośba o trwałe miejsce.** Przy starcie `game.js`:
   ```js
   navigator.storage?.persist?.().catch(()=>{});
   ```
   Chrome i Edge chronią wtedy dane przed sprzątaniem.

2. **Kopia do pliku.** W „Ustawieniach” (menu tytułowe i pauza) dodaj pozycję **„Kopia zapisu”**, a w niej:
   - **„Zapisz kopię do pliku”:** zbierz wszystkie klucze `localStorage` zaczynające się od `gromnica_` do obiektu
     ```js
     {gra:'Gromnica', wersja:1, data:'RRRR-MM-DD', zapisy:{klucz:tekst}}
     ```
     Pobierz go jako `gromnica-zapis-RRRR-MM-DD.json` (Blob i link z `download`). Potem napisz „Kopia zapisana”.
   - **„Wczytaj kopię z pliku”:**
     - ukryty `<input type="file" accept=".json,application/json" id="kopia" hidden>` w `index.html`;
     - wywołaj `.click()` w obsłudze klawisza lub dotyku, bo przeglądarka wymaga gestu (na padzie podpowiedz „Użyj klawiatury lub dotyku”);
     - po wczytaniu sprawdź `gra==='Gromnica'` i że klucze zaczynają się od `gromnica_`;
     - okno potwierdzenia: „Wczytać kopię? Obecny postęp zostanie zastąpiony.” z opcjami „Wróć” i „Wczytaj”;
     - po zgodzie wpisz klucze i przeładuj stronę;
     - błędny plik: „To nie jest kopia zapisu Gromnicy.”

3. **Instalacja jako aplikacja.**
   - Nowy plik `manifest.webmanifest`:
     ```json
     {"name":"Gromnica","short_name":"Gromnica","start_url":"./index.html","display":"fullscreen",
      "orientation":"landscape","background_color":"#050204","theme_color":"#050204",
      "icons":[{"src":"assets/ikony/ikona192.png","sizes":"192x192","type":"image/png"},
               {"src":"assets/ikony/ikona512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]}
     ```
   - W `<head>` `index.html`:
     ```html
     <link rel="manifest" href="manifest.webmanifest">
     <link rel="apple-touch-icon" href="assets/ikony/ikona180.png">
     <meta name="theme-color" content="#050204">
     ```
   - Ikony 180, 192 i 512 px: płomień gromnicy z medalionu HUD na tle `#050204`, z marginesem 12%. Skrypt `tools/build_ikony.py` (Pillow) z `assets/ui.png` albo z `art_src/hd/menu/`. Ikona jest do akceptacji autora.

4. **Podpowiedź dla iPhone'a.**
   - Warunek: `/iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone`.
   - Pod menu tytułowym jedna linia, małą czcionką: „Na iPhonie dodaj grę do ekranu początkowego (Udostępnij → Do ekranu początkowego). Inaczej Safari może po tygodniu skasować zapis.”
   - Znika po dodaniu gry do ekranu.

5. **Nieudany zapis.**
   - Gdy `writeSave()` złapie błąd, raz na uruchomienie pokaż napis: „Nie udało się zapisać postępu. Wyjdź z trybu prywatnego przeglądarki.”
   - Użyj `game.banner` albo napisu u dołu ekranu.

**Gotowe, gdy:**
- kopia pobrana na komputerze i wczytana w czystej przeglądarce odtwarza kampanię (popiół, kapliczka, dzwony);
- plik z błędną treścią daje napis i niczego nie psuje;
- Chrome w emulacji telefonu proponuje instalację;
- konsola bez błędów, dotyk 844×390 działa.

---

## H5. Wybór rozdziału bez zdradzania fabuły

**Po co:** nowy gracz widzi od razu „Matkę Niepogody” i „Nawię” i może wejść do rozdziałów I–VII, nie wiedząc, że to osobna próba.

**Rozwiązanie:**
1. **Funkcja `reached()` w `game.js`** zwraca najdalszy rozdział z zapisów:

   | Rozdział | Warunek |
   | --- | --- |
   | I | zawsze |
   | II | jest `MINE_KEY` |
   | III | jest `FOREST_KEY` |
   | IV | jest `HIGH_KEY` |
   | V | jest `gromnica_doliny_v1` |
   | VI | jest `gromnica_przelom_v1` |
   | VII | jest `gromnica_tatry_v1` |
   | VIII | jest `SOURCE_KEY` |
   | IX | `eighthFlame` w `SOURCE_KEY` |
   | X | `nawia` w `SOURCE_KEY` |

   Jeśli w `SOURCE_KEY` jest `finished`, dostępne są wszystkie.
2. **Rozdziały powyżej `reached()`:**
   - w liście w miejscu nazwy jest `· · ·` w kolorze `#7d6a55`, bez obrazu krainy (ciemne tło);
   - wybór gra `sfx.deny()` i pokazuje pod listą: „Ten rozdział jeszcze przed tobą.”
3. **Rozdział, który ruszy jako próba** (nie ma zapisu kampanii tego rozdziału): pod listą małą czcionką „Próba: osobny zapis i gotowe dary. Postęp nie przechodzi do kampanii.”
4. **Testerzy dalej wchodzą wszędzie:**
   - przez `proby.html` i strony `jura.html`, `tatry.html` itd.;
   - przez adres `index.html?wszystkie` (pokazuje wszystkie rozdziały, bez zapisu tej zmiany).
5. Na tej liście poprawka ozdobnika: odsuń prawy ozdobnik podświetlenia o 8 jednostek albo skróć pasek do szerokości najdłuższej nazwy plus 12.

**Gotowe, gdy:**
- czysta przeglądarka widzi tylko „I · Rozstaje Popiołów” i `· · ·`;
- zapis z dzwonem Strzygi odsłania II;
- zapis `finished` odsłania wszystko;
- `?wszystkie` działa;
- klawiatura, pad i dotyk bez błędów.

---

## H6. Telefon: kamera, czcionka, teksty

**Po co:** przyciski zasłaniają ok. 1/3 ekranu po prawej, czyli tam, skąd nadchodzą wrogowie, gdy Kat idzie w prawo. Teksty są małe, a przyciski mają zastępczą czcionkę.

**Rozwiązanie:**
1. **Kamera, `camTarget()`.** Zaraz po wyliczeniu `x`, poza zgromadzeniem i walką z bossem:
   ```js
   if(touchMode&&!gathering&&!game.bossActive&&p.dir>0)x+=60;
   ```
   Kat idący w prawo stoi wtedy ok. 35% od lewej krawędzi, przed przyciskami. W lewo bez zmian. Zgromadzenia i areny mają już swoje przesunięcia.
2. **Czcionka przycisków.** W `index.html`, w regułach `#touch` i `#rotate`, zamień `Grenze` na `Texturina`. Ta czcionka jest już zadeklarowana.
3. **Przezroczystość przycisków.** Niewciśnięte przyciski poza menu dostają `opacity:.72`, wciśnięte `1`. Dopisz regułę `#touch[data-surface=play] .tb:not(.on):not(.top){opacity:.72}`.
4. **Teksty.**
   - Przy dotyku tablice (SIGNS), rozmowy i podpowiedzi u dołu dostają rozmiar ×1,15, przez jeden mnożnik `TXT=touchMode?1.15:1` w miejscach, które je rysują.
   - Spis sterowania w pauzie na dotyku pokazuje zamiast klawiszy jedno zdanie: „Gałka: ruch. Przyciski po prawej: walka. Gałka w górę: modlitwa.”
   - Sprawdź każdy ekran, czy nic nie wychodzi poza ramkę przy W=640.
5. **Test na prawdziwym telefonie:** autor otwiera grę z GitHub Pages na swoim telefonie w poziomie i ocenia Rozstaje i jedną walkę z bossem. Bez tego nie wydajemy 1.0.

**Gotowe, gdy:**
- w emulacji 844×390 i 740×360 Kat idący w prawo jest przed przyciskami;
- teksty nie wychodzą poza ramki;
- przyciski mają czcionkę Texturina;
- autor potwierdził na telefonie.

---

## H7. Ustawienia: głośność, drżenie, błyski, spowolnienie

**Po co:** teraz są tylko przełączniki dźwięku i muzyki. Osoby wrażliwe na błyski i drżenie nie mogą ich wyłączyć.

**Rozwiązanie:**
1. **Strona „Ustawienia”** w menu tytułowym i w pauzie. Pauza: w miejsce „Dźwięk” i „Muzyka” jedna pozycja „Ustawienia”. Kolejność:

   | Pozycja | Wartości |
   | --- | --- |
   | Głośność efektów | 0–10, strzałki w lewo i w prawo, domyślnie 10 |
   | Głośność muzyki | 0–10, domyślnie 10 |
   | Drżenie obrazu | Wł./Wył. |
   | Błyski | Pełne/Słabe |
   | Spowolnienie czasu | Wł./Wył. |
   | Kopia zapisu | z H4 |
   | Wróć | |

2. **Zapis** w istniejącym `SETTINGS_KEY` (`gromnica_kampania_settings_v1`), nowe pola: `sfx`, `mus`, `shake`, `flash`, `slow`. Brak pola oznacza dawne zachowanie. Stare pola `muted` i `music` zostają: głośność 0 to wyciszenie.
3. **Kod:**
   - `master.gain.value = muted ? 0 : 0.5 * sfx / 10`, w obu miejscach;
   - muzyka: `tr.gain.gain.value = tr.vol * mus / 10`;
   - `shake()` i `punch()`: `if(!opts.shake)return;`;
   - błysk przy rysowaniu mnożony przez `opts.flash ? 1 : .25`, bo błysk po trafieniu niesie informację i nie znika całkiem;
   - `slowMo()`: `if(!opts.slow)return;`.
4. Klawisz M dalej wycisza wszystko.

**Gotowe, gdy:**
- każda opcja działa od razu i po odświeżeniu;
- stary zapis ustawień daje dawne zachowanie;
- pad, klawiatura i dotyk zmieniają wartości strzałkami lub gałką;
- konsola bez błędów.

---

## H8. Czytelność walki

**Po co:** Kat i niektórzy wrogowie zlewają się z ruchliwym, brązowym tłem (Połoniny, Rozstaje). Po usunięciu krzyżyków zapowiedź ciosu bez parowania to tylko czerwona poświata, której osoby źle rozróżniające czerwień mogą nie zauważyć.

**Rozwiązanie:**
1. **Kat.** Przy rysowaniu Kata (`spritePlayer()`) dodaj ciepłą poświatę: `g.shadowColor='rgba(255,214,160,.38)'`, `g.shadowBlur=3*RS`, a po rysunku `shadowBlur=0`.
2. **Wrogowie.** W `drawRegion()`, w pętli `for (const e of enemies)`, która rysuje zwykłych wrogów (`drawGem`, `highEnemy`, `groveEnemy`, `minerPaint` i reszta), ustaw przed rysunkiem `g.shadowColor='rgba(0,0,0,.55)'`, `g.shadowBlur=2*RS`, a po pętli `g.shadowBlur=0`. Ciemna obwódka odcina sylwetkę od tła. Bossowie bez zmian.
3. **Zapowiedź ciosu bez parowania** (autor wybiera):
   - **A. Polecane:** krótki niski dźwięk (dzwon `sfx.doom`, ciszej) i ciemnoczerwony krąg na ziemi pod wrogiem przez czas zamachu (`ring(x, stopy, 30, '#b0201a', wind, .22)`). Bez krzyżyków, to inny znak niż dawny.
   - **B.** Tylko dźwięk.
   - **C.** Bez zmian.
4. Wydajność: cień na jednej postaci jest tani. Sprawdź czas klatki w Tatrach z 6 wrogami na ekranie w emulacji telefonu. Dopuszczalny wzrost to najwyżej 1 ms.

**Gotowe, gdy:** zrzuty przed i po w Połoninach (pole 30) i Rozstajach (pole 25) pokazują wyraźniejsze sylwetki, autor wybrał wariant zapowiedzi, a czas klatki się mieści.

---

## H9. Dokumenty

**Po co:** opis gry w `AGENTS.md` mówi o „Hadrænie z mieczem”. `README`, `CZYTAJ` i `PRZEKAZANIE` są nieaktualne. Każdy agent zaczyna od złych informacji.

**Rozwiązanie:**
1. W `AGENTS.md` zamień sekcję „O grze” na:

   > **Gromnica** to soulslike 2D w klimacie polskiego folk-horroru, z malowaną grafiką i walką widzianą z boku. Akcja dzieje się w XVII–XVIII wieku na południu Polski pod czarnym, zaćmionym słońcem, które nie zachodzi.
   >
   > - **Bohater:** Kat Pokutnik, którego ludzie nazywają Mrokowidem. Jego prawdziwe imię, Jakub, pada pierwszy raz w IV rozdziale. Nosi drewnianą maskę pod czerwonym kapturem, szare rysie futro, siwą brodę, topór i tarczę, a przy pasie gromnicę w latarni.
   > - **Kampania:**
   >   - I Rozstaje Popiołów i zamek w Łańcucie (boss: Strzyga);
   >   - II Żupa Łez (Słona Wdowa);
   >   - III Knieja Zabłąkanych (Leszy);
   >   - IV Czarne Połoniny (Pani Połonin);
   >   - V Doliny i Jura (Kantor);
   >   - VI Pieniny (Flisak);
   >   - VII Podhale i Tatry (Opętany Gazda);
   >   - VIII Matka Niepogody na Diablaku;
   >   - IX Źródło Wisły (Odbicie Kata);
   >   - X Nawia, bez walki;
   >   - epilog o świcie.
   > - **Mechaniki:**
   >   - kapliczki zapisują grę, leczą, odnawiają gromnice i przywracają wrogów, a przy nich kupuje się ulepszenia, dary Drogi Pokuty i relikwie;
   >   - gromnice leczą;
   >   - popiół to waluta i po śmierci zostaje przy cieniu;
   >   - wytrzymałość;
   >   - trzy ciosy, mocny cios, atak w locie, egzekucja;
   >   - parowanie z kontrą, blok, unik;
   >   - zgromadzenia (walki w zamkniętym miejscu), skróty, urny;
   >   - wspomnienia „Pamięć wosku” po dzwonach.
   > - **Ton:** smutny i ponury, ale piękny. Żałoba, pokuta, święte świece, dzwony. Bez gore dla samego gore.
   > - **Fabuła:** obowiązują `propozycja_fabuly_dla_claude.txt` i `zlecenia/00_START.md`.

2. W „Technika (skrót)” zamień „poziom ma 220 kafelków” na „krainy mają od ok. 420 (Żupa) do 900 pól”. Klucz ustawień to `gromnica_kampania_settings_v1`.
3. Wpisy „Stanu prac” starsze niż 15.12.2026 i stare listy na końcu („Zrobione”, „Czeka na autora”, „Następne kroki”, „Wstrzymane”) przenieś bez zmian do nowego pliku `HISTORIA_PRAC.md`. W `AGENTS.md` zostaje zdanie: „Starsza historia jest w HISTORIA_PRAC.md.”
4. `README.md`:
   - pierwsze zdanie o dziesięciu rozdziałach i Nawii;
   - „Księga dróg i Próby bossów obejmują rozdziały I–IX”;
   - lista muzyki z `tytul` (menu tytułowe).
5. `CZYTAJ.md`: nagłówek „Gromnica • Dziesięć rozdziałów”.
6. `PRZEKAZANIE.md`: na górze trzy zdania:
   > Stan 16.12.2026: wszystko jest w `codex/final` i na GitHubie. Plan dalszych prac jest w `zlecenia/08_PO_AUDYCIE.md`. Niżej starsze przekazania.

**Gotowe, gdy:** w żadnym z tych plików nie ma Hadræna, miecza, 220 kafelków, „I–IV” przy Księdze i Próbach ani „ośmiu rozdziałów”, a `AGENTS.md` ma mniej niż 25 KB.

---

## H10. Księga dróg i Próby bossów

**Po co:** w `szlak.html` brakuje 15 nowych wrogów, a karty w `proby.html` mają portrety bossów sprzed arkuszy Gemini.

**Rozwiązanie, Księga dróg:**
- W tablicach miejsc w `szlak.html` (wpis: skrót, nazwa, miejsce, opis, wróg, rada) zamień wroga i radę tam, gdzie na tych polach stoi teraz nowy wróg. Pozycje są w spisach wrogów w `game.js`, szukaj po nazwach typów.
- Rady do przepisania co do znaku:

| Wróg | Rada |
| --- | --- |
| Południca | Sierp i szarżę sparujesz. Gdy zaczyna świecić żarem, odskocz, bo pali wszystko wokół siebie. |
| Pokutnik | Oba ciosy krzyżem sparujesz. Gdy klęka do pokuty, przez kilka sekund przyjmuje połowę obrażeń. Cofnij się wtedy i lecz. |
| Skarbnik | Kilof sparujesz. Przed błyskiem lampy odskocz. Gdy zapada się w ziemię, ruszaj się, bo wyjdzie tuż przy tobie. |
| Solny Posąg | Wolny, ale ciężki. Ostrze i szarżę sparujesz. Solne kolce biegną po ziemi daleko przed nim, przeskocz je. |
| Wilkołak | Pazury biją dwa razy, sparuj oba. Skoku nie zatrzymasz, przetocz się pod nim. Po wyciu jest szybszy. |
| Dziad | Kostur sparujesz. Garści popiołu i zawodzenia nie, cofnij się, gdy podnosi ręce. |
| Owczarz | Hak ciągnie Kata do niego, sparuj go. Przed ogniem odskocz. Trembita boli mało, ale sięga daleko. |
| Krukarz | Z bliska dziobie, dalej skacze, z daleka wypuszcza kruka. Kruka da się sparować. |
| Halabardnik | Trzyma cię na długość halabardy. Zamach dołem przeskocz, a cios z góry i pchnięcie przeczekaj unikiem. |
| Rusałka | Z dystansu smaga włosami. Z bliska chwyta albo krzyczy, wtedy odskocz. |
| Zbójnik | Tnie dwa razy pod rząd. Gdy odskoczy, za chwilę spadnie z góry, przetocz się. |
| Płanetnik | Linę i grad sparujesz. Gdy woła burzę, zejdź z miejsca, w które bije piorun. |
| Skalnik | Niczego nie sparujesz. Odskocz od uderzenia, przeskocz toczący się głaz, odejdź, gdy tupie. |
| Juhas | Hak sparujesz. Ślizg po lodzie przeskocz. Przed mroźnym tchnieniem odejdź na bok. |
| Wodnik | Sieć i plucie sparujesz. Gdy znika pod wodą, ruszaj się, bo wynurzy się przy tobie. |

Przed wpisaniem porównaj każdą radę z ruchem w grze. Jeśli ruch działa inaczej, dopisz to w „Uwagach” i nie zmieniaj rady samodzielnie.

**Rozwiązanie, Próby bossów:**
- Dołącz `<script src="assets/moby/moby.js"></script>`.
- Zamień portrety 0–7 na pierwszą klatkę pierwszego arkusza:
  ```js
  const M=window.GROMNICA_MOBY;
  ['strzyga','wdowa','leszy','pani','kantor','flisak','gazda','matka'].forEach((b,i)=>{
    const s=M[b+'_1a']; portrait(i,'moby/'+b+'_1a',[0,0,s.cw,s.ch]);
  });
  ```
  Sprawdź nazwy kluczy w `moby.js`, zanim to wpiszesz.
- Odbicie (karta 8) zostaje z klatką Kata.
- Usuń wczytywanie `dwie_dusze.js`, `bossowie.js` i `poloniny/pani.webp`, jeśli nic innego na stronie ich nie używa.

**Gotowe, gdy:** wszystkie 9 kart pokazuje bossa w obecnym wyglądzie, Księga ma rady dla 15 wrogów, a obie strony nie mają błędów w konsoli na 1440×810 i 844×390.

---

## H11. Drobne poprawki

1. `zlecenia/wzory/test_aren.cjs`: domyślna ścieżka na plik gry:
   ```js
   require(process.argv[2] ? require('path').resolve(process.argv[2]) : require('path').join(__dirname,'..','..','areny.js'))
   ```
   Usuń starą kopię `zlecenia/wzory/areny.js`.
2. `window.gromnica` tylko do testów:
   ```js
   if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)||/[?&]test\b/.test(location.search)) window.gromnica={…}
   ```
   Opisz to w `AGENTS.md` przy „Do testów”.
3. Numer wersji przy plikach gry:
   - w `index.html` każdy `<script src="…">` dostaje `?v=1.0.0`, a przy każdym wydaniu numer rośnie;
   - w rogu menu tytułowego mały napis `1.0.0` w kolorze `#6f5d4c`.

   Dzięki temu przeglądarka gracza nie pomiesza starego `game.js` z nowymi obrazami.
4. Napis „Pomódl się” po powrocie z śmierci czeka, aż zniknie tytuł krainy (`game.banner`), tak jak przy pierwszym wejściu.
5. Pliki w `assets` nieużywane przez żadną stronę (sprawdź także `szlak.html`, `proby.html`, `kat.html`, `nawia.js`, `lancut.js`) przenieś do `art_src/stare_assets/`. Pewne na dziś: `assets/fonts/grenze-latin*.woff2` i `jacquard24*`, jeśli H6 ich nie użyje. Każdy inny plik sprawdź osobno.

**Gotowe, gdy:**
- `node zlecenia/wzory/test_aren.cjs` bez argumentu testuje `areny.js`;
- na adresie innym niż localhost nie ma `window.gromnica`;
- konsola bez błędów i brakujących plików na wszystkich stronach.

---

## Po wydaniu 1.0

| Nr | Pomysł | Co trzeba |
| --- | --- | --- |
| P1 | Własni wrogowie Tatr i Źródła zamiast Węglarza i Błądnika (np. Strzygoń, Halny, Topielec z Soły) | arkusze z Nano Banana jak przy Krukarzu, wpis w GEM_MOVES |
| P2 | Licho w Kniei | zapowiedziane od 15.12, arkusz 16 klatek |
| P3 | Muzyka krain i bossów | propozycje w `Muzyka/propozycje Claude/zywe` (osiem krain), ocena autora. Dla bossów 2–3 utwory z Suno: Strzyga i Wdowa, góry, Odbicie |
| P4 | Jedno niepowtarzalne miejsce w każdej krainie (np. wspinaczka w Żupie po szybie, ucieczka przed lawiną w Tatrach) | projekt z autorem, każda kraina osobno |
| P5 | Wersja angielska | wyjęcie tekstów z `game.js` do jednej tabeli, potem przekład |
| P6 | Podział `game.js` na pliki (krainy, walka, menu) | tylko z testami automatu przed i po, bez zmian w rozgrywce |
