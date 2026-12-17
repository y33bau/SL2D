# Spis nieużywanych plików w `assets/`

Stan 17.12.2026, wersja 0.9.25. Niczego nie skasowano ani nie przeniesiono.

**Jak sprawdzone:** najpierw z kodu (wszystkie miejsca, które wczytują obrazy i dźwięki), potem w przeglądarce: start ośmiu krain i zamku, trzy areny, Próby, Księga dróg i strona ruchów Kata, a siedem krain także z ustawieniami telefonu. Gra wczytała 286 plików i żadnego z grupy 1 ani 2. Wspomnienia, dalsze komnaty zamku, Nawia i epilog są sprawdzone tylko w kodzie.

| Grupa | Pliki | MB | Propozycja |
| --- | --- | --- | --- |
| 1. Nieużywane | 66 | 47,2 | przenieść do `art_src/stare_assets/` |
| 2. Nieużywane, ale zostają | 4 | 0,6 | zostawić |
| 3. Zapas na wypadek błędu | 25 | 31,1 | zostawić |

Przeniesienie nie przyspieszy gry, bo tych plików i tak nie wczytuje. Zmniejszy za to paczkę do publikacji. Cały folder `assets/` ma 234 MB.

## 1. Nieużywane (47,2 MB)

### Dawne obrazy

| Plik w `assets/` | KB | Co to jest |
| --- | --- | --- |
| `hd/egzekucje.js` | 1 | opis dawnego arkusza egzekucji |
| `hd/egzekucje.webp` | 492 | dawne egzekucje, dziś są w arkuszu Kata |
| `hd/mamuna.webp` | 48 | dawna mamuna |
| `hd/pan_galeria.webp` | 773 | dawne tło Żupy |
| `jura/flisak.webp` | 343 | dawny Flisak |
| `jura/kantor.webp` | 408 | dawny Kantor |
| `knieja/brzezina.png` | 2790 | dawne tło Kniei |
| `knieja/topiel.png` | 2780 | dawne tło Kniei |
| `tatry/hale.webp` | 615 | dawne tło Tatr |
| `wosk/wyrok.webp` | 480 | dawny obraz wyroku, gra używa „wyrok_pisanie” |
| `zupa/jezi.png` | 2608 | dawne tło Żupy |
| `zupa/kopalnia.png` | 2674 | dawne tło Żupy |

### Powiększone wersje dawnych teł (33,2 MB)

Gra wczytuje dziś dalekie tła z `assets/krainy`, więc tych wersji już nie szuka.

- `tla/duze/` (komputer, 28 plików, 22,4 MB): brzezina, dunajec, galeria, hale, kopalnia, las, polana, poloniny0, poloniny1, poloniny2, poloniny3, szlak0, szlak1, szlak2, szlak3, szlak4, szlak5, szlak6, szlak8, sztolnia, tatry1, tatry2, tatry3, tatry4, tatry5, tatry6, topiel, zupa.
- `tla/telefon/` (telefon, 26 plików, 10,8 MB): brzezina, dunajec, kopalnia, las, polana, poloniny0, poloniny1, poloniny2, poloniny3, szlak0, szlak1, szlak2, szlak3, szlak4, szlak5, szlak6, szlak8, sztolnia, tatry1, tatry2, tatry3, tatry4, tatry5, tatry6, topiel, zupa.

Przy przenoszeniu trzeba też usunąć te nazwy z `tools/build_tla.py` i z `assets/tla/tla.js`, żeby skrypt ich nie odtworzył.

## 2. Nieużywane, ale zostają

- `warstwy_tla/rozstaje_srodek.webp` i `rozstaje_blisko.webp`: pas doliny w Rozstajach, wyłączony celowo, bo zasłaniał zaćmienie. Można go włączyć z powrotem.
- `moby/moby.json` i `warstwy_tla/warstwy.json`: opisy, które zapisują skrypty z `tools/`.

## 3. Zapas na wypadek błędu (31,1 MB)

Gra sięga po nie tylko wtedy, gdy zwykły plik się nie wczyta.

- Wersje PNG (15 plików, 29,6 MB), gdy nie zadziała WebP: `hd/grunt.png`, `hd/pomosty.png`, `hd/popielnik.png`, `interfejs/kapliczka.png`, `interfejs/okucia.png`, `knieja/leszy.png`, `knieja/mamuna_arkusz.png`, `knieja/moby.png`, `knieja/rekwizyty.png`, `zgromadzenia.png`, `zupa/obsada.png`, `zupa/pomosty.png`, `zupa/props.png`, `zupa/ruch.png`, `zupa/wywiew.png`.
- Mniejsze lub starsze tła (10 plików, 1,5 MB): `hd/tlo_blisko.webp`, `hd/tlo_daleko.webp`, `hd/tlo_srodek.webp`, `interfejs/kraina1.webp`, `interfejs/kraina6.webp`, `tlo1_blisko.png`, `tlo1_daleko.png`, `tlo1_niebo.png`, `tlo1_srodek.png`, `zrodlo/austria.webp`.
