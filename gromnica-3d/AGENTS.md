# Gromnica 3D: prototyp Doliny Watr

Osobna gra w świecie Gromnicy, widok izometryczny 3D. Ten folder nie korzysta z plików gry 2D i można go przenieść do własnego repo. Zasady pracy z autorem: `../AGENTS.md` i `../zlecenia/PROMPT_GROMNICA_IZOMETRYCZNA.md`.

- **Uruchomienie:** serwer w folderze, adres `/gromnica-3d/`. `?dotyk` włącza przyciski telefonu na komputerze.
- **Pliki:** `index.html` (interfejs), `gra.js` (mapa, sterowanie, walka, światło), `kat.js` (model i ruch Kata), `modele.js` (wrogowie i otoczenie z prostych brył), `dzwiek/`, `font/`. Three.js 0.170 z sieci (jsdelivr). Po zmianie podnieś `?v=` w `index.html` oraz w importach w `gra.js` i `kat.js` (wszędzie ta sama liczba).
- **Mapa:** polany w `SPOT`, ścieżki w `WAYS`. Poza nimi są stoki (`sd()`, `height()`). Stoki od strony kamery są łagodne, żeby nie zasłaniały Kata.
- **Mechaniki:** trzy ciosy, unik z nietykalnością, gromnica (krótko leczy, przytrzymana unosi światło), mrok na wrogach (`veil`), trzy watry, ciernie w bramie, Czuhajster w trzech fazach, powrót do kapliczki po śmierci. Nie ma parowania, bloku, popiołu, zapisu ani pada.
- **Test:** na localhost jest `window.g3`. `test/bot.js` daje `bot(true)`, który przechodzi całość.

## Stan prac

### 2026-12-17 (Claude): nowy Kat
Model według wzoru z gry 2D (`assets/hd/rys_wzor.webp`): rysi kaptur, drewniana półmaska, siwa broda, rysie futro w cętki, zszywany kożuch, ręcznik z haftem, dzwonek i bursztyny, tarcza na plecach, latarnia w lewej ręce. Stawy w łokciach i kolanach, kożuch z ośmiu falujących płatów, nowe pozy ciosów (`SW` w `kat.js`). Kamera bliżej o około 14%, światło na Kacie miękko ograniczone (`soft`), ślad topora zanika. Zasięg, obrażenia i czasy ciosów bez zmian. Bot: 5 na 5, 0–1 zgon. Podgląd z bliska: `test/podglad.js`. Nie sprawdzono: prawdziwy telefon.

### 2026-12-17 (Claude)
Pierwszy grywalny prototyp. Bot przeszedł całość 5 razy na 5, w 1:21–2:29, z 0–1 zgonem. Sprawdzone klawisze i dotyk (udawane zdarzenia, 844×390). Nie sprawdzono: prawdziwy telefon, dźwięk ze słuchu, trudność dla człowieka. Autor zagrał na komputerze i ocenił: świetny feeling, mimo że to proste bryły. Praca na gałęzi `gromnica-3d`.
