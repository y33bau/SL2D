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
2. Pobierz cudze zmiany: `git fetch`, a potem `git merge origin/main`, jeśli `main` jest dalej. Mogli tu pracować inni agenci.
3. Przeczytaj ten plik i `README.md`.
4. Sprawdź **Stan prac** i plan w `zlecenia/08_PO_AUDYCIE.md`. Zapytaj autora, od czego zaczynamy, jeśli nie powiedział tego wprost.

## Zasady współpracy

- **Odpowiadaj po polsku**, krótko, wynik na początku. Gdy jest wybór, daj jedną polecaną opcję.
- **Autor jest początkujący w IT.** Instrukcje pisz krok po kroku, bez żargonu. Podawaj, gdzie kliknąć i co wpisać.
- **Działamy powoli, krok po kroku.** Jeden element naraz, dopracowany. Po każdym kroku pokaż wynik (zrzut ekranu albo link do gry) i poczekaj na opinię autora, zanim zaczniesz następny.
- **Nie dodawaj rzeczy, o które nikt nie prosił.** Pomysły zapisz w Stanie prac jako propozycje.
- **Kilku agentów pracuje na tym samym repo.** Zawsze najpierw pobierz zmiany (`git fetch`). Rób małe commity z opisem po polsku. Przed wysłaniem zmian (`git push`) pobierz zmiany jeszcze raz. Większe prace rób na osobnej gałęzi i scalaj z `main` dopiero po teście.
- **Testuj przed commitem:** gra musi się uruchomić bez błędów w konsoli, na klawiaturze i na dotyku (telefon w poziomie).
- **Nie psuj sterowania dotykiem.** Autor testuje grę na telefonie.
- **Czas szacuj w minutach, realnie** (sama praca z krótkim testem). Godziny tylko dla długich testów automatem, i to po zapytaniu autora.
- **Teksty w grze piszemy poprawną polszczyzną:** interpunkcja, „Kat” wielką literą (także „syn Kata”), „zamkowy Kat” w prologu. Postać przy pierwszym pojawieniu dostaje rolę, dopiero potem imię. Do IX nikt nie zdradza, kto dopisał imię Macieja (także opisy, podpisy bossów i Księga).
- **Zlecenie grafik to jeden folder w folderze autora:** `PROMPTY.txt` z krokami KROK 1, 2, 3… (każdy krok to pełny blok między liniami `=====`, z liniami „DOŁĄCZ:” i „ZAPISZ JAKO:”), podfolder `wzory do dołączenia` (pliki „<nazwa wyniku> - WZÓR.jpg”) i pusty `gotowe`. Nigdy nie odsyłaj do promptu w innym pliku. Kopia `.md` w `art_src/` jest tylko dla repo.
- **Testy w przeglądarce:** jedna przeglądarka naraz, tylko tyle, ile trzeba. Przed testem zrób kopię kluczy `gromnica*` z localStorage (np. do `window.name`), po teście ją przywróć, cofnij rozmiar okna, zatrzymaj serwer i zamknij wszystkie procesy przeglądarki, które uruchomiłeś. Dłuższe testy automatem tylko po zgodzie autora.
- **Wysyłka:** gałąź robocza `codex/final` nie ma ustawionego śledzenia, więc `git pull` bez argumentów nie działa. Używaj `git fetch`, sprawdź `git merge-base --is-ancestor origin/main HEAD`, potem `git push origin codex/final codex/final:main` (obie gałęzie naraz).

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
- **Przedmioty na deskach** stawiaj przez `seat(x,y)`, a na nierównym gruncie przez `flatX()`. Duże rekwizyty i drzewa wbijaj w ziemię (`SINK`, `rootsInSoil()`), nic nie może wisieć nad trawą.
- **Pętla gry (`frame()`):** krok 1/60 s, ale rytm dopasowany do ekranu (`rate`, `pace`): 60/120/240 Hz dostają dokładny ułamek kroku na klatkę, 50/90/144 Hz przesuwają świat o czas klatki. Nie wracaj do prostego liczenia kroków, bo wróci przycinanie co dwie sekundy. Gra liczy wszystko od `dt`, więc krok krótszy niż 1/60 s jest bezpieczny (tak działa też spowolnienie).
- **Duże arkusze** (bossowie, efekty) rozpakowuje `warmUp()` zaraz po wczytaniu. Nowy duży arkusz wczytuj tak samo, inaczej pierwszy rysunek zatrzyma grę na kilkadziesiąt ms. Nie używaj `ctx.filter` na co dzień (rozbłysk trafienia to druga warstwa w trybie światła).
- **Arkusz bossa wczytany w środku walki zastępczej:** `handOver()` cofa bossa do spoczynku. Nowy boss z arkuszem potrzebuje tego samego.
- **Okienko przeglądarki:** gra ma własną funkcję `prompt()` (podpowiedzi klawiszy), więc okienko na tekst wołaj przez `window.prompt`.
- **Ustawienia** (`prefs`, klucz `gromnica_kampania_settings_v1`): `sfx`, `mus`, `shake`, `flash`, `slow`, `tester`. Lista w `SETTING_ROWS`, obsługa w `settingsInput`.
- **Tryb testera:** Ustawienia → „Kod testera” (kod zna autor, w kodzie zakodowany w `TESTER_CODE`). Otwiera wszystkie rozdziały (`reachedChapter()`), a IX i X bez kampanii startują w zapisie `gromnica_zrodlo_test` (`testerSource()`). Do testów można też dopisać `?wszystkie` w adresie.
- **Woda:** `waterSheen()` i lista `WATER` czekają na pasy z Gemini (`Woda - Gemini`, `tools/build_woda.py`). Do tego czasu rysują się dawne kreski z kodu.
- **Testy w ukrytym panelu przeglądarki:** gdy panel jest schowany, `requestAnimationFrame` stoi, a obrazy z kolejki się nie wczytują. Pokaż panel albo rysuj klatkę ręcznie przez `window.gromnica.render()` i `gromnica.step(dt)`.

## Grafiki z Gemini i Nano Banana

Autor generuje grafiki według zleceń w `art_src/ZLECENIE_*_GEMINI.md` i wrzuca je do swoich folderów (`Bossy Gemini`, `Moby Gemini`, `Tła Gemini` i inne). Zadanie agenta:
1. pociąć arkusze skryptami z `tools/`;
2. zapisać wynik w `assets/`;
3. podpiąć grafikę w `game.js`;
4. pokazać zrzuty autorowi.

Zlecenia dla autora piszemy jako jeden plik z gotowymi promptami krok po kroku i folder wzorów do dołączenia.

## Stan prac

Pełna historia wpisów jest w `HISTORIA_PRAC.md`. Tu jest tylko stan bieżący. Nowy wpis dopisuj na górze, krótko: data, kto, wersja, co zmienione, jak sprawdzone, czego nie sprawdzono.

### Decyzja autora 2026-12-17: gra 2D gotowa, dalej wersja 3D

Autor uznał Gromnicę 2D (0.9.25) za gotową, a poprawki wprowadzi kiedyś. Nie proponuj nowych prac w grze 2D, dopóki o nie nie poprosi. Teraz rozwijamy wersję 3D w folderze `gromnica-3d/` na gałęzi `gromnica-3d`. Zacznij od `gromnica-3d/AGENTS.md`. **Tego samego dnia autor wybrał Godota: nowa wersja na PC powstaje w `gromnica-godot/` (zacznij od `gromnica-godot/AGENTS.md`), a `gromnica-3d/` zostaje jako wzór.** Autor zagrał w prototyp Doliny Watr: feeling mu się podoba, mimo prostych brył. Nie scalaj tej gałęzi z `main` bez jego zgody.

### Przekazanie 2026-12-17 (Claude, wersja 0.9.25)

**Gdzie jesteśmy:** gra ma całą kampanię I–X z epilogiem. Plan po audycie (H1–H11) jest zrobiony. Zostaje wydanie 1.0 (G3 w `zlecenia/07_ZAMKNIECIE.md`). Gałęzie `codex/final` i `main` na GitHubie są równe.

**Ostatnie zmiany (szczegóły w historii):**
- 0.9.25: koniec okresowego przycinania (rytm pętli `frame()`), autor potwierdził na telefonie.
- 0.9.24: tryb testera.
- 0.9.23: kręgi Utopców leżą na wodzie, boss nie zamiera po wczytaniu arkusza (`handOver()`).
- 0.9.22: drzewa wbite korzeniami w ziemię.
- 0.9.17–0.9.20: równowaga walki. `CHAIN` 0,05 s, powrót po trzecim ciosie 0,40 s, uzbrojonych wrogów (`ARMED`) przerywa tylko mocny cios albo kontra, hajduk 78 PŻ, dziad 96.
- 0.9.16: Matka bez zwiech (`warmUp()`), bossowie aren oddychają.
- 0.9.12–0.9.13: malowane efekty z arkuszy autora (`swiatla`, `otoczenie`, `dodatki`).
- 0.9.5–0.9.10: prolog z obrazami, pytania rozdziałów, przegląd wszystkich tekstów.

**Do zrobienia przed 1.0 (G3), propozycja autorowi czeka na zgodę:**
1. Lista sprawdzenia w `zlecenia/09_LISTA_TELEFON_PAD.md`: telefon autor potwierdził 17.12 („Telefon jest ok”), pad czeka na sprawdzenie.
2. Nieużywane pliki w `assets/`: 60 starych teł (45 MB) usunięte 17.12 za zgodą autora, gra uruchomiona bez braków. Spis i 6 pozostałych plików w `zlecenia/10_NIEUZYWANE_PLIKI.md`.
3. Napis „Zapalam gromnicę…” przy wolnym łączu: jest w grze od 14.12 (`awaitArt()`, `artMissing()`, `drawLoading()`).
4. `README.md` i `CZYTAJ.md`: uaktualnione 17.12 (ustawienia, kopia zapisu, tryb testera bez kodu, rozdział X, pliki do hostingu, licencje, opis po angielsku).
5. Po zgodzie autora tag `v1.0` i miejsce publikacji (wybiera autor, np. GitHub Pages lub itch.io).

**Wstrzymane:** woda (czeka na obrazy autora, autor uznał ją za mniej pilną). Trudność bossów (H3) autor ocenia sam, grając.

**Osobny projekt:** autor dostał prompt na nową grę w tym świecie, izometryczne action RPG (`zlecenia/PROMPT_GROMNICA_IZOMETRYCZNA.md`). Ma powstać w osobnym folderze i repo i nie dotyczy tego repo.

**Niesprawdzone na prawdziwym telefonie przez agenta:** tryb testera (wpisanie kodu dotykiem), układ ustawień w pauzie. Autor gra na telefonie na bieżąco i zgłasza problemy sam.

**Niezapisane w gicie, celowo:** foldery autora `* Gemini/` i `Muzyka/` oraz robocze zrzuty w `art_src/hd/`.

