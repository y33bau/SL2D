# Spis nieużywanych plików w `assets/`

Stan 17.12.2026, wersja 0.9.25.

## Usunięte za zgodą autora (60 plików, 45,4 MB)

- 54 powiększone wersje dawnych teł z `tla/duze/` i `tla/telefon/`. Gra wczytuje dziś dalekie tła z `assets/krainy`.
- 6 dawnych teł: `knieja/brzezina.png`, `knieja/topiel.png`, `tatry/hale.webp`, `zupa/jezi.png`, `zupa/kopalnia.png`, `hd/pan_galeria.webp`.

Usunięte są też ich wpisy w `assets/tla/tla.js`, `tools/build_tla.py` i wczytywanie w `game.js`. Plik można odzyskać z historii, np. `git checkout cb634bc -- assets/zupa/jezi.png`.

**Jak sprawdzone:** w przeglądarce na komputerze start ośmiu krain, komnaty zamku, wszystkie wspomnienia, Echa krain, Nawia i epilog, Próby, Księga dróg i strona ruchów Kata, a z ustawieniami telefonu krainy, Echa i część Nawii. Bez brakujących plików i błędów gry. Bez prawdziwego telefonu.

## Nieużywane, jeszcze w `assets/` (6 plików, 1,8 MB)

To nie są tła, więc zostały do decyzji autora: `hd/egzekucje.js`, `hd/egzekucje.webp`, `hd/mamuna.webp`, `jura/flisak.webp`, `jura/kantor.webp`, `wosk/wyrok.webp`.

## Nieużywane, ale zostają

- `warstwy_tla/rozstaje_srodek.webp` i `rozstaje_blisko.webp`: pas doliny w Rozstajach, wyłączony celowo, bo zasłaniał zaćmienie. Można go włączyć z powrotem.
- `moby/moby.json` i `warstwy_tla/warstwy.json`: opisy, które zapisują skrypty z `tools/`.

## Zapas na wypadek błędu (31,1 MB)

Gra sięga po nie tylko wtedy, gdy zwykły plik się nie wczyta.

- Wersje PNG (15 plików, 29,6 MB), gdy nie zadziała WebP: `hd/grunt.png`, `hd/pomosty.png`, `hd/popielnik.png`, `interfejs/kapliczka.png`, `interfejs/okucia.png`, `knieja/leszy.png`, `knieja/mamuna_arkusz.png`, `knieja/moby.png`, `knieja/rekwizyty.png`, `zgromadzenia.png`, `zupa/obsada.png`, `zupa/pomosty.png`, `zupa/props.png`, `zupa/ruch.png`, `zupa/wywiew.png`.
- Mniejsze lub starsze tła (10 plików, 1,5 MB): `hd/tlo_blisko.webp`, `hd/tlo_daleko.webp`, `hd/tlo_srodek.webp`, `interfejs/kraina1.webp`, `interfejs/kraina6.webp`, `tlo1_blisko.png`, `tlo1_daleko.png`, `tlo1_niebo.png`, `tlo1_srodek.png`, `zrodlo/austria.webp`.
