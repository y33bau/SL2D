# Gromnica

Soulslike 2D w klimacie polskiego folk-horroru, w dziesięciu rozdziałach. Kat Pokutnik wędruje przez Rozstaje Popiołów i zamek w Łańcucie, Żupę Łez, Knieję Zabłąkanych, Czarne Połoniny, Doliny i Jurę, Pieniny, Podhale i Tatry. W VIII rozdziale schodzi z Rysów na Diablak do Matki Niepogody, w IX wspina się do źródła Wisły na Baraniej Górze, a w X przeprawia się przez Nawię. Gra kończy się epilogiem o świcie.

**In English:** *Gromnica* is a 2D soulslike steeped in Polish folk horror. A penitent executioner crosses southern Poland under an eclipsed sun that never sets. It has ten chapters and runs in the browser, on a computer or a phone, with keyboard, gamepad or touch controls. The game is in Polish.

Po czwartym dzwonie droga prowadzi przez [Doliny i Jurę](jura.html) do spalonego klasztoru, a potem przez [Pieniny](pieniny.html) do Flisaka. Po Opętanym Gaździe uderz w siódmy dzwon i wybierz Enter lub Atak. [Matka Niepogody](zrodlo.html) uruchamia rozdział VIII z osobnym zapisem.

Bezpośrednie wejścia do rozdziałów z osobnymi zapisami obejmują też [Połoniny](poloniny.html) i [Tatry](tatry.html). [Księga dróg](szlak.html) i [Próby bossów](proby.html) obejmują rozdziały I–IX.

## Wersja WWW

Gra jest statyczna. Użyj gałęzi `main`, katalogu głównego `/` i pliku startowego `index.html`. Nie wymaga budowania. Do osobnego hostingu skopiuj z katalogu głównego wszystkie pliki `.html` i `.js`, `manifest.webmanifest`, `favicon.ico` oraz cały katalog `assets/`.

Lokalnie uruchom `python -m http.server 8000 --bind 127.0.0.1` w katalogu głównym i otwórz http://127.0.0.1:8000/.

[Instrukcja gry](CZYTAJ.md) · [Próby bossów](proby.html) · [Animacje Kata](kat.html) · [Księga dróg](szlak.html)

## Sterowanie

| Akcja | Klawiatura | Gamepad |
| --- | --- | --- |
| Ruch | A / D, strzałki | lewa gałka, krzyżak |
| Skok | Spacja | A |
| Atak (combo ×3) | J, X | X, RB |
| Unik (nietykalność) | K, Shift, C | B, LT |
| Mocny cios lub egzekucja | U | RT |
| Parowanie / blok po przytrzymaniu | L, V | LB |
| Gromnica (leczenie) | F, R | Y |
| Modlitwa przy kapliczce | E, W | krzyżak w górę |
| Pauza, wycisz | Esc, M | Start |
| Mapa | Tab | Back (Select) |

Na padzie lewe górne przyciski bronią, a prawe atakują. W menu krzyżak lub gałka wybiera, A zatwierdza, B wraca. Przytrzymany kierunek przewija listę, a w Echach krain LB i RB zmieniają strony. Gra podpowiada przyciski tego sterowania, którego użyto ostatnio, z nazwami dla padów Xbox, PlayStation i Nintendo.

### Telefon (dotyk)

Przyciski dotykowe pojawiają się same na telefonie i tablecie. Graj w poziomie.

- **Ruch:** dotknij lewej połowy ekranu i przeciągnij. Gałka pojawia się pod palcem.
- **Modlitwa przy kapliczce:** gałka w górę.
- **Przyciski po prawej:** Skok, Atak, Mocny, Unik, Paruj, Lecz.
- **U góry:** pauza (II) i pełny ekran. Mapa jest w menu pauzy.

W menu kapliczki gałka wybiera, Atak zatwierdza, a Unik wychodzi. „Mapa i podróż” przenosi do innej rozpalonej kapliczki.

## Ustawienia i kopia zapisu

„Ustawienia” są w menu głównym i w pauzie:

- głośność efektów i głośność muzyki, osobno od 0 do 10,
- drżenie obrazu, błyski i spowolnienie czasu,
- „Kopia zapisu”: zapisuje cały postęp do pliku i wczytuje go z powrotem, także na innym urządzeniu. Wczytana kopia zastępuje obecny postęp,
- „Kod testera”: po wpisaniu kodu otwiera wszystkie rozdziały. Służy do sprawdzania gry.

## Mechaniki

- Parowanie tuż przed ciosem ogłusza wroga, a następne cięcie to kontra (×3, na bossa ×2,5). Pociski ogników da się odbić.
- Żółta poświata zapowiada cios, który da się sparować. Przy czerwonej trzeba zrobić unik.
- Po śmierci popiół zostaje przy cieniu pątnika. Jeśli zginiesz drugi raz, zanim go odzyskasz, przepada.
- Modlitwa przy kapliczce leczy, odnawia gromnice i przywraca wrogów. Za popiół kupisz tam ulepszenia: zdrowie, obrażenia i dodatkową gromnicę.
- Postęp zapisuje się w przeglądarce osobno dla poszczególnych rozdziałów. Zapis z lokalnego pliku nie przejdzie sam na stronę WWW. Przeniesiesz go przez „Kopię zapisu”.

## Grafika postaci

Rysi Kat ma 160 klatek w `assets/hd/kat_rys.webp`. Współrzędne przechowuje `assets/hd/kat_rys.js`. Źródła i skrypt pakowania są w `art_src/hd/bohater/rys/v7/`. Poniższe narzędzia dotyczą pierwotnych materiałów. Ponowne zbudowanie starego atlasu nadpisze późniejsze modyfikacje.

Utopiec, bies, błędny ognik i Strzyga (obie fazy, `gra/assets/wrogowie/`) pochodzą z arkuszy gry NightBrand (repo `y33bau/wyprawa`). Narzędzie `tools/build_sprites.py` wycina z nich klatki, przycina je, skaluje i składa w atlas `assets/sprites.webp` z opisem w `assets/sprites.js`:

```
python3 tools/build_sprites.py /ścieżka/do/wyprawa
```

Bez atlasu gra nadal działa i rysuje postacie kształtami z kodu.

## Muzyka i dźwięki

`tools/copy_audio.py` kopiuje z NightBrand 35 efektów (Kenney i inne paczki CC0, opis źródeł w `wyprawa/docs/ASSETY_UKLAD.md`) do `assets/audio/`.

Siedem utworów autora to krótkie pętle `assets/audio/music_*.mp3`:

- `tytul`: menu tytułowe,
- `piesn`: zakończenia rozdziałów, wspomnienia po dzwonach i Nawia,
- `droga`: Rozstaje, Żupa, Knieja i Źródło Wisły,
- `gory`: Połoniny, Jura, Pieniny i Tatry,
- `zamek`: komnaty Łańcuta,
- `walka`: bossowie,
- `swit`: świt w epilogu i menu po ukończeniu gry.

Pętle wycina `tools/petle.py`.

```
python3 tools/copy_audio.py /ścieżka/do/wyprawa
```

Głośność efektów jest wyrównywana w kodzie (`SAMPLE_DB` w `game.js`). Głośność efektów i muzyki ustawia się osobno w Ustawieniach, a przeglądarka ją zapamiętuje. Gra otwarta z pliku odtwarza efekty przez `<audio>`, a z serwera przez Web Audio. Gdy plik się nie wczyta, gra odtwarza dźwięk generowany w kodzie.

## Autorzy i licencje

- **Gra, fabuła i muzyka:** autor repozytorium (y33bau). Grafiki powstały z użyciem generatorów obrazów Gemini i Nano Banana.
- **Efekty dźwiękowe:** Kenney i inne paczki na licencji CC0.
- **Czcionki:** Grenze Gotisch i Texturina, SIL Open Font License 1.1. Pełny tekst jest w [assets/fonts/OFL.txt](assets/fonts/OFL.txt).
