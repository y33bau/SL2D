# Gromnica

Soulslike 2D w klimacie polskiego folk-horroru. Kat Pokutnik wędruje przez Rozstaje Popiołów, Żupę Łez, Knieję Zabłąkanych, Czarne Połoniny, Podhale i Tatry. W VI rozdziale „Głos spod wody” schodzi z Rysów i dociera przez Beskidy do źródła Wisły.

Po Opętanym Gaździe uderz w piąty dzwon i wybierz Enter lub Atak. [Źródło Wisły](zrodlo.html) uruchamia rozdział VI z osobnym zapisem.

Po Leszym uderz w dzwon i zatwierdź przejście. Plik [poloniny.html](poloniny.html) uruchamia IV rozdział z osobnym zapisem. Po Pani Połonin uderz w czwarty dzwon i wybierz Enter lub Atak, aby przejść do V rozdziału. [Tatry](tatry.html) otwierają go z osobnym zapisem. [Księga dróg](szlak.html) i [Próby bossów](proby.html) obejmują rozdziały I–IV.

## Wersja WWW

Gra jest statyczna. Użyj gałęzi `main`, katalogu głównego `/` i pliku startowego `index.html`. Nie wymaga budowania. Do osobnego hostingu wystarczą pliki HTML z katalogu głównego, `game.js` i cały katalog `assets/`. Folder `Podglad-Gromnica-Zupa/` zawiera starszą kopię roboczą.

Lokalnie uruchom `python -m http.server 8000 --bind 127.0.0.1` w katalogu głównym i otwórz http://127.0.0.1:8000/.

[Instrukcja gry](CZYTAJ.md) · [Próby bossów](proby.html) · [Animacje Kata](kat.html) · [Księga dróg](szlak.html)

## Sterowanie

| Akcja | Klawiatura | Gamepad |
| --- | --- | --- |
| Ruch | A / D, strzałki | lewa gałka, krzyżak |
| Skok | Spacja | A |
| Atak (combo ×3) | J, X | X |
| Unik (nietykalność) | K, Shift, C | B, RT |
| Mocny cios lub egzekucja | U | RB |
| Parowanie / blok po przytrzymaniu | L, V | LB, LT |
| Gromnica (leczenie) | F, R | Y |
| Modlitwa przy kapliczce | E, W | krzyżak w górę |
| Pauza, wycisz | Esc, M | Start |
| Mapa | Tab | Back (Select) |

### Telefon (dotyk)

Przyciski dotykowe pojawiają się same na telefonie i tablecie. Graj w poziomie.

- **Ruch:** dotknij lewej połowy ekranu i przeciągnij. Gałka pojawia się pod palcem.
- **Modlitwa przy kapliczce:** gałka w górę.
- **Przyciski po prawej:** Skok, Atak, Mocny, Unik, Paruj, Lecz.
- **U góry:** pauza (II) i pełny ekran. Mapa jest w menu pauzy.

W menu kapliczki gałka wybiera, Atak zatwierdza, a Unik wychodzi. „Mapa i podróż” przenosi do innej rozpalonej kapliczki.

## Mechaniki

- Parowanie tuż przed ciosem ogłusza wroga, a następne cięcie to kontra (×3, na bossa ×2,5). Pociski ogników da się odbić.
- Czerwona poświata zapowiada cios, którego nie da się sparować: trzeba zrobić unik.
- Po śmierci popiół zostaje przy cieniu pątnika. Jeśli zginiesz drugi raz, zanim go odzyskasz, przepada.
- Modlitwa przy kapliczce leczy, odnawia gromnice i przywraca wrogów. Za popiół kupisz tam ulepszenia: zdrowie, obrażenia i dodatkową gromnicę.
- Postęp zapisuje się w przeglądarce osobno dla poszczególnych rozdziałów. Zapis z lokalnego pliku nie przeniesie się automatycznie na stronę WWW.

## Grafika postaci

Rysi Kat ma 160 klatek w `assets/hd/kat_rys.webp`. Współrzędne przechowuje `assets/hd/kat_rys.js`. Źródła i skrypt pakowania są w `art_src/hd/bohater/rys/v7/`. Poniższe narzędzia dotyczą pierwotnych materiałów. Ponowne zbudowanie starego atlasu nadpisze późniejsze modyfikacje.

Rycerz Hadræn (`gra/assets/bohaterowie/`, klatki z boku), utopiec, bies, błędny ognik i Strzyga (obie fazy, `gra/assets/wrogowie/`) pochodzą z arkuszy gry NightBrand (repo `y33bau/wyprawa`). Skok rycerza używa klatek chodu, bo arkusze nie mają osobnej animacji skoku. Narzędzie `tools/build_sprites.py` wycina z nich klatki, przycina je, skaluje i składa w atlas `assets/sprites.webp` z opisem w `assets/sprites.js`:

```
python3 tools/build_sprites.py /ścieżka/do/wyprawa
```

Bez atlasu gra nadal działa i rysuje postacie kształtami z kodu.

## Muzyka i dźwięki

`tools/copy_audio.py` kopiuje z NightBrand 37 efektów (Kenney i inne paczki CC0, opis źródeł w `wyprawa/docs/ASSETY_UKLAD.md`) oraz 3 utwory do `assets/audio/`. Utwory są przekodowane do 128 kb/s:

- menu i zakończenie: `intro`,
- eksploracja: `c1` (Spalona Osada),
- walka ze Strzygą: `crypt`.

```
python3 tools/copy_audio.py /ścieżka/do/wyprawa
```

Głośność efektów jest wyrównywana w kodzie (`SAMPLE_DB` w `game.js`). Muzyka i dźwięk mają osobne przełączniki w menu pauzy, zapamiętywane w przeglądarce. Gra otwarta z pliku odtwarza efekty przez `<audio>`, a z serwera przez Web Audio. Gdy plik się nie wczyta, gra odtwarza dźwięk generowany w kodzie.
