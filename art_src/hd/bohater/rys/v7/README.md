# Rysi Kat · 160 klatek

**Od 15.12.2026 gra bierze klatki przez tools/kat_gemini.py** (część przemalowana w Gemini, opis w art_src/hd/bohater/ZLECENIE_KAT_GEMINI.md). Po pakuj.cjs i popraw.py skopiuj wynik do art_src/hd/bohater/gemini/stary_atlas.webp i .js, potem uruchom python tools/kat_gemini.py.

Wzór z potarganą brodą znajduje się w `../kat_baza_v7.png`, a pieczęć w `../tarcza_pieczec.png`. Każda poza obejmuje dłoń i topór w jednym rysunku. Nie nakładaj osobnego topora.

Wymagany jest Node.js z dostępnym modułem sharp. Z katalogu głównego uruchom `node art_src/hd/bohater/rys/v7/pakuj.cjs`. Parametr `--inspect` pokazuje liczbę i rozmiary wykrytych sylwetek bez zapisu. Alternatywnie podaj ścieżkę istniejącego folderu, aby podczas budowania zapisać tam również dziesięć przezroczystych PNG 1536 × 1536. Komórki mają 384 × 384, punkt odniesienia (172, 340).

Po każdym pakowaniu uruchom raz `python art_src/hd/bohater/rys/v7/popraw.py` (Pillow, numpy, opencv-python). Skrypt łata dziurki po usuniętym tle i poprawia klatki biegu. Dalsza noga trafia do cienia, w 25 bliższa przechodzi przed podporową, a tułów lekko się kołysze. Po zmianie rysunków w s1 popraw w nim obrysy nóg.

Pliki s0–s9 są surowymi źródłami, niektóre z jasnym tłem. Skrypt izoluje sylwetki według kanału alfa i usuwa jasne tło tam, gdzie jest to konieczne. W pozy.json każda para oznacza wysokość w jednostkach gry i położenie osi postaci w procentach szerokości kadru. Pakowanie zachowuje proporcje. Pliki gry są w assets/hd. Podgląd ruchu w kat.html.

| Źródło | Klatki od zera | Ruchy w kolejności czytania |
| --- | --- | --- |
| s0 | 0–15 | Oddech, wybicie, zmęczenie |
| s1 | 16–31 | Bieg |
| s2 | 32–47 | Lot, lądowanie, unik w locie |
| s3 | 48–63 | Przewrót, pierwsze cięcie |
| s4 | 64–79 | Drugie i trzecie cięcie |
| s5 | 80–95 | Mocny cios, atak w locie |
| s6 | 96–111 | Wyjęcie tarczy, blok, parowanie, schowanie |
| s7 | 112–127 | Kontra, zranienie, krok w gardzie |
| s8 | 128–143 | Modlitwa i śmierć |
| s9 | 144–159 | Wyrok, Strzyga, Wdowa, Leszy |
