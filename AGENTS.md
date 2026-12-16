# Instrukcja projektu: Gromnica (SL2D)

Ten plik czyta każdy agent (Claude, ChatGPT/Codex i inni) przed rozpoczęciem pracy. Trzymaj go aktualnym: po każdym większym kroku dopisz krótki wpis na górze **Stanu prac**. Starsza historia jest w `HISTORIA_PRAC.md`. Plan dalszych prac jest w `zlecenia/08_PO_AUDYCIE.md`.

## O grze

**Gromnica** to soulslike 2D w klimacie polskiego folk-horroru, z malowaną grafiką i walką widzianą z boku. Akcja dzieje się w XVII–XVIII wieku na południu Polski pod czarnym, zaćmionym słońcem, które nie zachodzi.

- **Bohater:** Kat Pokutnik, którego ludzie nazywają Mrokowidem. Jego prawdziwe imię, Jakub, pada pierwszy raz w IV rozdziale. Nosi drewnianą maskę pod czerwonym kapturem, szare rysie futro, siwą brodę, topór i tarczę, a przy pasie gromnicę w latarni.
- **Kampania:**
  - I Rozstaje Popiołów i zamek w Łańcucie (boss: Strzyga);
  - II Żupa Łez (Słona Wdowa);
  - III Knieja Zabłąkanych (Leszy);
  - IV Czarne Połoniny (Pani Połonin);
  - V Doliny i Jura (Kantor);
  - VI Pieniny (Flisak);
  - VII Podhale i Tatry (Opętany Gazda);
  - VIII Matka Niepogody na Diablaku;
  - IX Źródło Wisły (Odbicie Kata);
  - X Nawia, bez walki;
  - epilog o świcie.
- **Mechaniki:**
  - kapliczki zapisują grę, leczą, odnawiają gromnice i przywracają wrogów, a przy nich kupuje się ulepszenia, dary Drogi Pokuty i relikwie;
  - gromnice leczą, liczba ładunków jest ograniczona;
  - popiół to waluta i po śmierci zostaje przy cieniu, do którego trzeba wrócić;
  - wytrzymałość, trzy ciosy, mocny cios, atak w locie, egzekucja;
  - parowanie z kontrą, blok, unik z nietykalnością;
  - zapowiedź ciosu: żółta poświata, gdy cios da się sparować, czerwona, gdy trzeba uciekać;
  - zgromadzenia (walki w zamkniętym miejscu), skróty, urny;
  - wspomnienia „Pamięć wosku” po dzwonach.
- **Ton:** smutny i ponury, ale piękny. Żałoba, pokuta, święte świece, dzwony. Bez gore dla samego gore.
- **Fabuła:** obowiązują `propozycja_fabuly_dla_claude.txt` i `zlecenia/00_START.md`.

## Gdzie co jest

| Co | Gdzie |
| --- | --- |
| Repo gry | https://github.com/y33bau/SL2D, gałąź `main` (robocza `codex/final`) |
| Folder lokalny autora (Windows) | `C:\Users\Admin\Desktop\A D R I A N\projekt 2D` |
| Plan prac | `zlecenia/08_PO_AUDYCIE.md`, audyt w `zlecenia/AUDYT_2026-12-16.md` |
| Zlecenia grafik dla Gemini i Nano Banana | `art_src/ZLECENIE_*_GEMINI.md` |
| Surowe grafiki i muzyka autora | foldery `* Gemini/` i `Muzyka/` w folderze lokalnym, git ich nie śledzi |
| Źródła grafik w repo | `art_src/` |
| Sterowanie i mechaniki dla gracza | `README.md`, `CZYTAJ.md` |
| Trudność bossów | `zlecenia/PRZEJSCIE.md` |
| Źródło dawnych sprite'ów i dźwięków (tylko do odczytu) | https://github.com/y33bau/wyprawa, folder `gra/assets` (NightBrand) |

Repo **wyprawa** to osobny projekt (NightBrand). Nie zmieniaj go. Jego zasady (np. „nie dodawaj dotyku”) **nie dotyczą** Gromnicy.

## Start pracy: zawsze w tej kolejności

1. Otwórz folder lokalny autora albo repo `y33bau/SL2D`. Jeśli folder jest pusty: `git clone https://github.com/y33bau/SL2D .`
2. `git pull`. Mogli tu pracować inni agenci.
3. Przeczytaj ten plik i `README.md`.
4. Sprawdź **Stan prac** i plan w `zlecenia/08_PO_AUDYCIE.md`. Zapytaj autora, od czego zaczynamy, jeśli nie powiedział tego wprost.

## Zasady współpracy

- **Odpowiadaj po polsku**, krótko, wynik na początku. Gdy jest wybór, daj jedną polecaną opcję.
- **Autor jest początkujący w IT.** Instrukcje pisz krok po kroku, bez żargonu. Podawaj, gdzie kliknąć i co wpisać.
- **Działamy powoli, krok po kroku.** Jeden element naraz, dopracowany. Po każdym kroku pokaż wynik (zrzut ekranu albo link do gry) i poczekaj na opinię autora, zanim zaczniesz następny.
- **Nie dodawaj rzeczy, o które nikt nie prosił.** Pomysły zapisz w Stanie prac jako propozycje.
- **Kilku agentów pracuje na tym samym repo.** Zawsze najpierw `git pull`. Rób małe commity z opisem po polsku. Przed wysłaniem zmian (`git push`) pobierz zmiany jeszcze raz. Większe prace rób na osobnej gałęzi i scalaj z `main` dopiero po teście.
- **Testuj przed commitem:** gra musi się uruchomić bez błędów w konsoli, na klawiaturze i na dotyku (telefon w poziomie).
- **Nie psuj sterowania dotykiem.** Autor testuje grę na telefonie.

## Podział pracy z autorem

**Autor mówi „co” i „czy dobrze”:**
- zgłasza, co mu się nie podoba albo co chce mieć, choćby jednym zdaniem i zrzutem;
- ocenia efekt na telefonie;
- decyduje o tym, co zmienia grę: trudność, mechaniki, fabuła, teksty.

**Agent robi „jak” i dopracowanie, bez pytania:**
- każdą zmianę wyglądu dopracowuje do końca: styk z ziemią (korzenie w glebie, nic nie wisi w powietrzu), wtopienie, cień, proporcje i to, czy coś nie zasłania gry;
- sprawdza ją w powiększeniu samego płótna gry (narysowanego 2–3 razy większe na nakładce) i w widoku telefonu w poziomie, a nie na zwykłym małym zrzucie;
- wysyła autorowi zbliżenie albo zrzut z miejsca, o które chodziło, a nie samo zapewnienie, że jest dobrze;
- mówi wprost, czego nie sprawdził.

**Agent pyta autora tylko, gdy:**
- zmiana dotyka rozgrywki albo fabuły: wtedy daje jedną propozycję z liczbami;
- nie wie, o które miejsce chodzi: wtedy prosi o zrzut, zamiast zgadywać.

**Autor nie musi:**
- tłumaczyć oczywistych rzeczy w grafice;
- pilnować wersji, commitów, testów ani notatek dla innych agentów.

## Technika (skrót)

- **Kod:** czysty JavaScript i Canvas, bez bibliotek i bez budowania. `index.html`, `game.js` (całość gry), `areny.js` (walki Kantora, Flisaka i Matki), `lancut.js` (zamek), `nawia.js` (rozdział X), `pad.js` (pad na stronach pomocniczych). Uruchomienie: `python -m http.server 8000 --bind 127.0.0.1` i `localhost:8000`.
- **Świat:** widok 480×270 jednostek (na dotyku szerokość `W` rośnie do 640), kafelek 16, krainy od 416 (Żupa) do 900 pól. Stały krok gry 1/60 s. Krainę wybiera adres (`#szyb`, `#bor`, `#berdo`, `#doliny`, `#przelom`, `#turnie`, `#wisla` i ich próby), flagi `SALT`, `WOOD`, `HIGH`, `TATRY`, `SOURCE`, `passage`.
- **Tła:** dalekie w `assets/krainy` (`tools/build_krainy.py`), pasy doliny w `assets/warstwy_tla` (`tools/build_warstwy_tla.py`), ostrzejsze wersje w `assets/tla` (`tools/build_tla.py`). Rysują je `farView()`, `roadPanorama()` i `drawValley()`.
- **Kat:** `assets/hd/kat_rys.*` z klatek Gemini (`tools/build_moby.py`, `tools/kat_gemini.py`). Nie uruchamiaj `pakuj.cjs` ani `popraw.py` na `assets/hd`, bo nadpiszą nowe klatki.
- **Wrogowie i bossowie:** atlasy w `assets/moby` (`tools/build_moby.py`, `tools/pakuj_moby.py`). Ruchy w `GEM_MOVES`, `SOUL_MOVES`, `WDOWA_MOVES`, `LESZY_MOVES`, `PANI_MOVES`, `GAZDA_MOVES` i w `areny.js`. Nowy ruch bossa, który da się sparować, dopisz do `BOSS_PARRY`.
- **Efekty:** `assets/efekty` (`tools/build_efekty.py`), prostokąty w `FX_RECTS`, rysuje `vfx()`.
- **Dźwięk:** `assets/audio`, muzyka `music_*.mp3`, pętle wycina `tools/petle.py` (długości w `MUSIC`). Nowy plik efektu zmierz i dopisz do `SAMPLE_DB`, `SWING_PEAK` lub `SAMPLE_ONSET`.
- **Zapis:** localStorage, osobny klucz dla każdej krainy: kampania `gromnica_kampania_v1`, dalej `gromnica_zupa_v1`, `gromnica_knieja_v1`, `gromnica_poloniny_v1`, `gromnica_doliny_v1`, `gromnica_przelom_v1`, `gromnica_tatry_v1`, `gromnica_wisla_v1`. Próby mają własne klucze. Pola przechodzące do następnej krainy dopisz do `CARRIED`. Ustawienia: `gromnica_kampania_settings_v1`.
- **Wersja:** `VERSION` w `game.js` i `?v=` przy skryptach w `index.html`. Podnoś je razem przy każdym wydaniu, żeby telefon nie trzymał starego `game.js`.
- **Wczytywanie:** obrazy menu oznaczaj `early()`, reszta czeka w kolejce. Po podmianie PNG z listy w `tools/build_lekkie.py` uruchom ten skrypt.
- **Do testów:** `window.gromnica` (gracz, wrogowie, boss, `teleport`, `spawn`, `row`) działa tylko na localhost, z pliku albo z `?test` w adresie. Test aren: `node zlecenia/wzory/test_aren.cjs`.
- **Dotyk:** gałka na lewej połowie ekranu, przyciski po prawej, to samo wejście co klawiatura. Menu rysuj przez `page()`, nazwy klawiszy przez `walkKey()`, `sceneKey()`, `padName()`.
- **Przedmioty na deskach** stawiaj przez `seat(x,y)`, a na nierównym gruncie przez `flatX()`.

## Grafiki z Gemini i Nano Banana

Autor generuje grafiki według zleceń w `art_src/ZLECENIE_*_GEMINI.md` i wrzuca je do swoich folderów (`Bossy Gemini`, `Moby Gemini`, `Tła Gemini` i inne). Zadanie agenta:
1. pociąć arkusze skryptami z `tools/`;
2. zapisać wynik w `assets/`;
3. podpiąć grafikę w `game.js`;
4. pokazać zrzuty autorowi.

Zlecenia dla autora piszemy jako jeden plik z gotowymi promptami krok po kroku i folder wzorów do dołączenia.

## Stan prac

2026-12-17 — Claude, wersja 0.9.25, na uwagę autora, że gra momentami lekko przycina. Przyczyna nie leżała w rysowaniu (przejście przez Knieję i Połoniny nie dało żadnej długiej klatki), tylko w rytmie pętli: zegar ekranu nigdy nie jest równo 1/60 s, więc przy 60 Hz mniej więcej co dwie sekundy jedna klatka nie dostawała kroku gry, a następna dostawała dwa (szarpnięcie). Teraz `frame()` mierzy średni odstęp klatek (`rate`). Ekran 30, 60, 120 albo 240 Hz dostaje dokładny ułamek kroku na klatkę (drgania zegara do 1,2 ms są wyrównywane). Ekran 50, 90, 144 Hz itp. przesuwa świat o czas swojej klatki (`pace`, kroki nie dłuższe niż 1/60 s), tak jak już robiło spowolnienie czasu. Sprawdzono na podstawionych zegarach 50, 59,94, 60, 90 i 144 Hz: każda klatka dostaje równy krok, czas gry biegnie 1:1, bez błędów konsoli. Telefonu nie sprawdzano.

2026-12-16 — Claude, wersja 0.9.24, na prośbę autora: tryb testera. W Ustawieniach (menu i pauza) jest pozycja „Kod testera”, która otwiera okienko przeglądarki na kod (podał go autor, w kodzie zapisany zakodowany w `TESTER_CODE`, wielkość liter bez znaczenia). Poprawny kod zapisuje `tester: true` w ustawieniach (`gromnica_kampania_settings_v1`) i otwiera wszystkie rozdziały na liście (`reachedChapter()`), a pozycja zmienia się na „Tryb testera: wyłącz”. IX i X bez kampanii za sobą startują w zapisie testowym `gromnica_zrodlo_test` (`testerSource()`): IX przy kapliczce „Pod Diablakiem” po Matce, X na brzegu Nawii. Gdy kampania już tam doszła, używany jest jej zapis. VIII wybrane potem jako próba zaczyna ten zapis od nowa. Uwaga: gra ma własną funkcję `prompt()` (podpowiedzi klawiszy), okienko trzeba wołać przez `window.prompt`. Lista ustawień na ekranie tytułowym jest gęstsza (8 wierszy). Sprawdzono na 1280×720 i 844×390: zły i dobry kod, lista rozdziałów, wejście do IX, X i ponownie VIII. Telefonu nie sprawdzano.

2026-12-16 — Claude, wersja 0.9.23, przegląd czterech podpiętych, a nieoglądanych efektów w powiększeniu płótna. Kręgi przy Utopcach (`dodatki` 6) schodziły w glebę pod stawem: są teraz spłaszczone (wysokość 16) i przycięte do powierzchni wody w `millRipples()`. Zimne iskry w Żupie, krąg ostatniego ciosu i krąg uniku „o włos” wyglądają dobrze i zostały bez zmian. Przy okazji znaleziony błąd: gdy arkusz bossa wczytał się w środku ciosu z zastępczej walki, Słona Wdowa stała w zamachu na zawsze. `handOver()` cofa wtedy bossa do spoczynku (Wdowa, Leszy, Pani Połonin, Gazda), sprawdzone na Wdowie. `window.gromnica.render()` rysuje klatkę ręcznie, do testów w ukrytym panelu. Zbliżenia: `art_src/hd/efekt_*.jpg`. Bez błędów konsoli, telefonu nie sprawdzano.

2026-12-16 — Claude, wersja 0.9.22, na zrzut i uwagę autora (0.9.21 nie wystarczyła, przerwa była dalej widoczna). Drzewa przy drodze (`bigDecor`) są wbite w ziemię o część wysokości zmierzoną z obrazów (`SINK`: drzewo1 12%, drzewo2 8%, drzewo3 13%, drzewo4 18%, plus 3 jednostki), a `rootsInSoil()` rysuje na glebie dolną część drzewa, która w niej stopniowo znika i ciemnieje, z cieniem u stopy. Sprawdzono w powiększeniu obrazu gry (płótno 1280×720 powiększone 2,7–3,2 razy) na Gościńcu (244) i na wzgórzu z krzyżem (212), bez błędów konsoli. Zrzuty: `art_src/hd/korzenie_*_0_9_22.jpg`. Zasada na przyszłość: styk rekwizytu z ziemią oglądać w powiększeniu płótna, nie na zwykłym zrzucie.

2026-12-16 — Claude, wersja 0.9.20, na prośbę autora („minimalne wyzwanie, czasem krok w tył i jeszcze raz”). Hajduk ma 78 PŻ zamiast 65, dziad 96 zamiast 80 (+20%). Zamach uzbrojonego wroga (`ARMED`) przerywa teraz tylko mocny cios albo kontra, a trzeci cios serii już nie (`steady` w `damageEnemy`), bo dotąd trzeci cios trafiał akurat w zamach dziada i go kasował. Pomiar przy samym klepaniu ataku: w Jurze z trzema ulepszeniami ciosu zbójnik i juhas trafiają w 9–10 walkach na 10, dziad w 2 na 10, a w zamku bez ulepszeń hajduk w 2 na 10. Drobnica (wypalony, mamuna) nadal pada bez oddania ciosu. Bez błędów konsoli.

2026-12-16 — Claude, wersja 0.9.19, równowaga walki z wrogami według propozycji przyjętej przez autora. Odstępy Kata prawie jak dawniej: następny cios serii rusza 0,05 s po trafieniu (`CHAIN`), po trzecim ciosie powrót 0,40 s (dawniej 0,32), cała seria około 1,05 s zamiast 0,9, więc bossowie praktycznie bez zmian. Uzbrojeni wrogowie (`ARMED`: zbójnik, hajduk, juhas, dziad, owczarz, płanetnik, wodnik, skarbnik, południca, bartnik, wilkołak) kończą zamach i otrząsają się z zachwiania mimo lekkich ciosów, a przerywa ich trzeci cios serii, mocny cios albo kontra. Drobnica chwieje się od każdego ciosu. Pomiar przy samym klepaniu ataku: zbójnik i juhas trafiają gracza prawie w każdej walce, hajduk i dziad nadal giną (0,9 i 1,5 s), zanim pierwszy raz zaatakują, bo mają mało zdrowia, a wypalony i mamuna padają w 0,9–1,2 s. Bez błędów konsoli.

2026-12-16 — Claude, wersja 0.9.18, na doprecyzowanie autora („wydłużyć odstępy między ciosami, nie znacznie”). Cofnięta odporność wrogów na lekki cios z 0.9.17: każdy cios znów przerywa zamach lekkiego wroga. Zostały same odstępy: następny cios serii rusza 0,09 s po trafieniu poprzedniego (`CHAIN`), a po trzecim ciosie powrót trwa 0,45 s zamiast 0,32. Przy samym klepaniu ataku zabicie trwa 0,95–2,5 s zamiast 0,67–1,8. Bez błędów konsoli.

2026-12-16 — Claude, wersja 0.9.17, na uwagę autora, że wrogów da się zaspamować samym atakiem. Pomiar przed zmianą: przy samym klepaniu ataku zbójnik, hajduk, juhas, dziad i halabardnik ginęli w 0,7–1,8 s i żaden nie zadał ciosu. Zmiany: następny cios serii rusza 0,07 s po trafieniu poprzedniego (`CHAIN`), trzeci cios ma dłuższy powrót (0,45 zamiast 0,32), a lekki cios nie przerywa wrogowi zamachu i nie przedłuża zachwiania (przerywa trzeci cios serii, mocny cios i kontra, `breaks` w `damageEnemy`). Po zmianie zabicie trwa 1,0–2,3 s, a zbójnik i juhas zdążają trafić spamującego gracza. Pełna seria trzech ciosów trwa około 1,16 s zamiast 0,89, więc walki z bossami mogą być nieco dłuższe. Bez błędów konsoli, telefon i odczucie ocenia autor.

2026-12-16 — Claude, wersja 0.9.16, na uwagę autora, że Matka Niepogody ma lekkie zwiechy i bywa sztywna. Zwiechy: duży arkusz bossa rozpakowywał się dopiero przy pierwszym rysunku, co dawało około 50 ms przerwy na komputerze (na telefonie więcej) przy pierwszym ruchu z każdego arkusza i przy drugiej fazie. Teraz `warmUp()` rozpakowuje każdy arkusz bossa (`sheetLoad`) i każdy arkusz efektów (`fxReady`) zaraz po wczytaniu, przez rysunek jednego piksela w pełnej skali (pomniejszony rysunek tego nie robi), a arena od razu wczytuje efekty swojego bossa. Rozbłysk trafienia w `paintSheet()` to druga warstwa w trybie światła zamiast filtra `brightness`. Sztywność: bossowie aren (Kantor, Flisak, Matka) lekko oddychają, gdy trzymają jedną klatkę, a przed ciosem szybciej. Zmierzono: pierwszy rysunek po przygotowaniu trwa 1,3 ms zamiast 54. Próba Matki przeszła obie fazy bez błędów konsoli, `test_aren.cjs` OK. Płynności na telefonie nie mierzono.

2026-12-16 — Claude, wersja 0.9.15, na prośbę autora o żywą wodę. Zlecenie na pięć malowanych pasów wody czeka u autora w `Woda - Gemini` (kopia `art_src/ZLECENIE_WODA_GEMINI.md`): 1 staw, 2 słone jezioro, 3 topiel, 4 rzeka, 5 mgła. W grze jest już wspólna warstwa `waterSheen()`, która kładzie pas na wodę w trybie światła i przesuwa go w dwóch warstwach w przeciwne strony (rzeka w jedną stronę, `flow`), z mgłą nad wodą. Podpięte są jezioro w Żupie i topiel w Kniei, a do czasu obrazów rysują się dawne kreski z kodu. Po dostarczeniu: `python tools/build_woda.py` (przycina, wygasza brzegi i skleja końce pasa bez szwu, zapisuje `assets/woda/woda1–5.webp`), potem numery gotowych pasów do `WATER` w game.js. Staw na Rozstajach, Dunajec, Wisła, rzeka Flisaka i fosa są wmalowane w tła i dostaną pas po przyjściu obrazów. Sprawdzono jezioro w Żupie na pasie zastępczym na 1280×720, bez błędów konsoli.

2026-12-16 — Claude, wersja 0.9.14, na uwagę autora, że tło Rozstajów jest zasłonięte i nie widać budynków, cerkwi ani zamku. Przyczyna: dalekie widoki leżały nisko, za pasem środkowym (ruina, wierzba, płot) i ziemią. Teraz pasy doliny (środkowy i bliski) nie są na Rozstajach rysowane, a `crossroadsBackdrop()` trzyma zaćmienie w kadrze, podnosi horyzont (wsie, młyn, most, zamek) nad grunt i przesuwa wszystkie widoki jednym wspólnym przesunięciem, więc przy przenikaniu nie ma podwójnego zaćmienia. Pliki `rozstaje_srodek` zostały jako zapas. Sprawdzono 1280×720 w pięciu miejscach, bez błędów konsoli. Telefon sprawdza autor.

2026-12-16 — Claude, wersja 0.9.13. Podpięty arkusz brakujących efektów od autora (`art_src/efekty/dodatki.png`, atlas `assets/efekty/dodatki.webp`, `tools/build_efekty.py dodatki`, `dodatki` w `FX_RECTS`). Pola: 0 krąg uniku „o włos”, 1 krąg ostatniego ciosu, 2 zimne iskry trafienia w Żupie, 3 krąg klątwy Babiej Jędzy, 4 słup klątwy, 5 kręgi nurkującej Wiślanicy, 6 kręgi przy Utopcach (`millRipples`), 7 i 8 płomienie świec, które na zmianę przenikają się w `drawFlame()`. Kontra ze zranieniem i drugi krąg ostatniego ciosu biorą iskry `swiatla` 4. Każde miejsce bez wczytanego arkusza rysuje dawny efekt z kodu. Sprawdzono w przeglądarce klątwę Jędzy, nurkowanie Wiślanicy i świece na Rozstajach, bez błędów konsoli. Uniku „o włos”, ostatniego ciosu i Utopców nie oglądano.

2026-12-16 — Claude, wersja 0.9.12. Podpięte gotowe arkusze autora, które leżały nieużywane. Przy parowaniu zamiast dwóch kółek jest błysk (`swiatla` 5) i snop iskier (`swiatla` 4), a trafienie toporem ma snop iskier (`swiatla` 4) zamiast rysowanej gwiazdki (w Żupie zostaje zimna gwiazdka z kodu). Kurz przy lądowaniu dużego wroga i przy mocnym ciosie w ziemię to obłok z `otoczenie` 1. `ring()` ma nowy parametr `art` = [arkusz, pole, skala, na ziemi], a bez wczytanego arkusza rysuje dawne kółko. Oba arkusze wczytuje `startRun()`. Zlecenie `Efekty Kata - Gemini` (kopia `art_src/ZLECENIE_EFEKTY_KATA_GEMINI.md`) obejmuje teraz tylko brakujące efekty, jeden arkusz 3×3: krąg uniku „o włos”, krąg ostatniego ciosu, zimne iskry do Żupy, klątwa Babiej Jędzy (krąg i słup), kręgi Wiślanicy i Utopców oraz dwa płomienie świec. Sprawdzono parowanie i trafienie na Rozstajach w przeglądarce, bez błędów konsoli. Telefon sprawdza autor.

2026-12-16 — Claude, wersja 0.9.10, na prośbę autora. Przegląd wszystkich tekstów gry i Księgi dróg (około 1200) pod kątem polszczyzny i fabuły. Poprawione: kropka po cudzysłowie zamykającym, „Kat” i „Strzyga” wielką literą, przydomki bossów małą literą po przecinku, kilka niezręcznych zdań. Fabuła: na dębie Maciej mówi „Zostawiłem ci maskę. Ty mnie tylko imię na wyroku” (było odwrotnie niż w fabule), w IV nad mnichem jest podpis „Przełożony klasztoru”, żeby w X było wiadomo, kim jest przełożony, żona w Nawii mówi „znalazłam naszego syna”, a w epilogu Kat mówi do matki Macieja „Przyniosłem wam jego płomień, matko”. Na prośbę autora wspomnienie w Żywcu nazywa się „Podcienia” zamiast „Mała Austria” (pliki obrazu zostały pod nazwą `austria`). Teksty zmierzone w przeglądarce, bez błędów konsoli.

2026-12-16 — Claude, wersja 0.9.7. Prolog ma obrazy z Gemini pod kartami: `assets/chata/prolog1.webp` (miasteczko, słońce czernieje) i `prolog2.webp` (zgaszone gromnice, jeden płomień), źródła w `art_src/chata/prolog*.jpg`. Wersja 0.9.8 dokłada `prolog3.webp` (zatrzymany pogrzeb, duch nie może odejść) i `prolog4.webp` (kobieta w ciemnym oknie chaty, zapowiedź epilogu). `PROLOG_ART` = [1,3,2,4], każda karta ma swój obraz.

2026-12-16 — Claude, wersja 0.9.6, z obrazów autora z Gemini. Rozstaje mają sześć nowych teł dalekich (`assets/krainy/rozstaje0–5`, `tools/build_krainy.py`) i nowy pas środkowy (`assets/warstwy_tla/rozstaje_srodek`). Rysuje je `crossroadsBackdrop()`: niebo nie przewija się, więc zaćmienie stoi w miejscu, a każde tło lekko się przesuwa w swoim odcinku i przenika w następne (granice `CROSS_BOUNDS`: 0, 87, 183, 337, 402, 565). Bliskiego pasa Rozstajów, jak w Żupie, nie rysujemy, bo zasłaniał zaćmienie. Stare `tlo_*` zostały jako zapas. Brama do Chóru Głuchych w Żupie to teraz rama w skale (`assets/zupa/brama_rama.webp`) i osobna krata (`brama_krata.webp`), która po otwarciu wjeżdża pod belkę. Źródła są w `art_src/zupa/brama_*.png`. Sprawdzono na 1280×720 Rozstaje w siedmiu miejscach i bramę zamkniętą i otwartą, bez błędów konsoli. Telefon sprawdza autor.

2026-12-16 — Claude, wersja 0.9.5, na uwagę autora, że fabuła toczy się obok gry. Przed pobudką w chacie jest prolog o Dniu Bez Jutra i celu gry: niesiemy cudzy płomień, ktoś czeka, aż go odniesiemy (`PROLOG` w game.js). Pod nazwą pierwszego miejsca każdej krainy pada „Rozdział N · pytanie” (`CHAPTER_ASK`). Lista wspomnień przy kapliczce ma przy każdym jedno zdanie „co pamiętam” (`waxKnow`). Postaci dostają role: Maciej to „węglarz, jedyny przyjaciel kata”, żona kata jest podpisana, list jest „od matki Macieja”, a Ostap pierwszy mówi „Jakub”. W V rękę syna prowadzi Jakub, nie jego ojciec, więc zgadza się z IX. Zasady są zapisane w `propozycja_fabuly_dla_claude.txt`. Zlecenia dla Gemini czekają u autora: `Tła Gemini/Rozstaje`, `Tła Gemini/Brama Żupy` i `Tła Gemini/Prolog` (kopie w `art_src/ZLECENIE_*`). Sprawdzono prolog, napis rozdziału, listę wspomnień i scenę IV na 1280×720, bez błędów konsoli.

2026-12-16 — Claude, wersja 0.9.4, na prośbę autora. Ze środkowego pasa Kniei usunięte brzozy z płasko uciętymi koronami. Zostały grunt, paprocie, kapliczka i kłoda, a drzewa daje dalekie tło. Źródło to `art_src/warstwy_tla/knieja_srodek.png`. Pasy doliny wszystkich krain mają teraz pełną rozdzielczość od Gemini, 2496×1664 (`MAX_W` w `tools/build_warstwy_tla.py`, Tatry zostają w 1536, bo takie są źródła). Gra wczytuje je z `?b=3`. Pasy buduje się z folderu, w którym leżą pliki „<Nazwa> 1.png” i „<Nazwa> 2.png” z `Tła Gemini/nowe/rozpakowane`, plus `knieja_srodek.png` i `zupa_srodek.png` z `art_src/warstwy_tla`, ale bez „Żupa 1.png” i „Żupa 2.png”. Obejrzane na 1280×720: Knieja, Połoniny, Jura, Pieniny, Tatry, Źródło i Rozstaje, bez błędów konsoli. Tatry mają najmniejsze źródła (tło 1920, pasy 1536). Większe dałby tylko nowy eksport z Gemini.

2026-12-16 — Claude, wersja 0.9.3, na prośbę autora. Ze środkowego pasa Żupy wycięta kapliczka w skale (powtarzała się co kawałek, także obok prawdziwej kapliczki). Źródło to `art_src/warstwy_tla/zupa_srodek.png`, przebudowa: `python tools/build_warstwy_tla.py art_src/warstwy_tla zupa`. Plik `zupa_blisko.webp` usunięty. Nagłówki krain, kwestie postaci (`banner`) i tablice przy drodze stoją teraz u góry, na środku ekranu: na telefonie pod przyciskami pauzy, w walce z bossem pod jego paskiem (`bannerTop()`, `signTop()`). Tło pod tablicami jest przezroczystsze, a `txt()` ma kontur rosnący z wielkością liter i miękki cień. Sprawdzono 844×390 i 1280×720 bez błędów konsoli. Walki z bossem z napisem nie sprawdzano.

2026-12-16 — Claude, wersja 0.9.2, na uwagę autora o Żupie. Dalekie tła wszystkich krain (`assets/krainy`) mają teraz pełną rozdzielczość od Gemini, 2720×1530 zamiast 1920×1080 (Tatry miały tylko 1920). Na dużym ekranie były miększe niż pasy doliny przed nimi. Gra wczytuje je z `?w=2720`, żeby telefon nie trzymał starych plików. W Żupie nie ma już bliskiego pasa doliny (wielkie rusztowania i słup soli w skali pomostów zagracały kopalnię i zasłaniały dalekie tło). Do rozważenia: w środkowym pasie Żupy co kawałek powtarza się kapliczka w skale, także obok prawdziwej kapliczki.

2026-12-16 — Claude, cały pakiet z planu (H2, H4–H7, H9–H11), wersja 0.9.1. Ustawienia w menu i w pauzie: głośność efektów i muzyki 0–10, drżenie, błyski (pełne lub słabe), spowolnienie, kopia zapisu do pliku `gromnica-zapis-RRRR-MM-DD.json` i z pliku (wszystkie klucze `gromnica_`), pola `sfx`, `mus`, `shake`, `flash`, `slow` w `gromnica_kampania_settings_v1`. Gra prosi przeglądarkę o trwałe miejsce, ma ikonę i `manifest.webmanifest` (ikony z `tools/build_ikony.py`), na iPhonie pod menu jest podpowiedź o ekranie początkowym, a nieudany zapis daje jeden napis. Wybór rozdziału zakrywa rozdziały, do których gracz jeszcze nie doszedł (`reachedChapter()`, `?wszystkie` pokazuje wszystkie), i podpisuje rozdziały, które ruszą jako próba. Na dotyku kamera przesuwa Kata idącego w prawo o 60 przed przyciski, przyciski mają Texturinę i w spoczynku przezroczystość .72, tablice i podpowiedzi są o 15% większe, a pauza zamiast listy klawiszy ma trzy zdania. Księga dróg ma rady dla 15 nowych wrogów, a Próby bossów pokazują ich obecny wygląd. Sprawdzono start gry, ustawienia, wczytanie kopii i pauzę na 960×540 i 844×390 bez błędów konsoli. Telefon sprawdza autor.

2026-12-16 — Claude, H8 na pomysł autora. Gdy wróg lub boss bierze zamach, od ziemi pod nim wstaje łuna: żółta, gdy cios da się sparować, czerwona, gdy trzeba uciekać. Na uwagę autora łuna to miękka poświata za postacią (gradient promienisty w trybie screen, bez ostrych krawędzi), a dawne poświaty zapowiedzi mają swoje pierwotne barwy. Kod: warnGlow(), underGlow(), warnParry(), bossParry() i BOSS_PARRY w game.js, a na arenach pole parry z areny.js. Nowy ruch bossa, który da się sparować, dopisz do BOSS_PARRY. Sprawdzono tylko start gry i brak błędów konsoli przy zamachach wrogów w Tatrach, kolory ocenia autor na telefonie.

2026-12-16 — Claude, na prośbę autora. Pełny audyt gry w zlecenia/AUDYT_2026-12-16.md (ocena 7,5/10), a plan poprawek z gotowymi rozwiązaniami (H1–H11, potem G3 i propozycje po 1.0) w zlecenia/08_PO_AUDYCIE.md. Gałąź claude/sl2d-setup-fa326d (nowe tła Żupy i Kniei, propozycje muzyki) jest scalona z codex/final, tylko lokalnie. Wbudowana przeglądarka 960×540: Żupa (10, 100, 172, 370), Knieja (130, 420) oraz 740×340 Knieja (560), bez błędów konsoli i brakujących plików. Bez telefonu.

2026-12-16 — Claude. Nowe tła z Gemini w Żupie i Kniei (Tła Gemini/nowe, Zupa_Lez.zip i Knieja_Zablakanych.zip). Tła dalekie assets/krainy/zupa0–3 i knieja0–4 (tools/build_krainy.py), pasy zupa i knieja w assets/warstwy_tla. Obie krainy przeszły z drawPanorama na roadPanorama z farRise. Żupa: szyb, warzelnia, jezioro, szyb, kaplica, granice 0, 71, 140, 206, 341, a łączniki zachowują sól. Knieja: sztolnia, brzezina, topiel, polana, dzwonnica, polana, granice 0, 80, 180, 370, 490, 630. Stare pliki pan_*.webp zostały, bo korzystają z nich wspomnienia. Wbudowana przeglądarka 960×540: Żupa (30, 100, 175, 330), Knieja (30, 250, 520), bez błędów konsoli. Bez telefonu.
