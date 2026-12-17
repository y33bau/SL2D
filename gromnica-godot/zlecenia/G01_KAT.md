# G01: dalszy szlif modelu Kata

Zleca: Claude (kierownik prac). Wykonuje: ChatGPT na gałęzi `chatgpt/G01` od `gromnica-3d`.

Autor o wersji 0.3.1: „jest o wiele lepiej, ale dalej wymaga dopracowania”. Wzór wyglądu to `assets/hd/rys_wzor.webp`: Kat z gry 2D, malowany. Model jest w `gromnica-godot/narzedzia/kat.js`, a eksport opisuje `PROMPT_DLA_CHATGPT.txt`. Futra na barkach, tarczy, topora i latarni nie przerabiaj, bo są już dobre.

Zrób punkty po kolei. Po każdym zrób zbliżenia (`--portret`) i obejrzyj je w powiększeniu.

## 1. Kożuch: kolor, łaty, szwy (najważniejsze)
- Dziś kożuch świeci pomarańczowo w ciepłym świetle. Na wzorze jest szarobrązowy, zgaszony. Zmień `COAT` na ok. `#463a32`, a `COAT2` na ok. `#66574a` (także w połach `pola_*`). Dobierz tak, żeby przy watrze był brązowy, a nie pomarańczowy.
- Dodaj 3–4 łaty w innym odcieniu (płaskie prostokąty lekko odstające od kożucha, różne rozmiary 0,08–0,16) na tułowiu i połach oraz grube szwy krzyżykowe wzdłuż ich brzegów. Dziś „szwy” to pojedyncze kreski.
- Pionowa kremowa listwa futra z przodu, tam gdzie kożuch się zapina (jak na wzorze), od pasa do dołu poły.

## 2. Maska: drewno, nie twarz
- Dziś maska wygląda jak pomarańczowa twarz z zamkniętymi oczami. Na wzorze to ciemne, chłodne drewno z rytem.
- Drewno ciemniejsze i chłodniejsze (ok. `#4a3a2a` w cieniu, `#7a6446` na wypukłościach). Szczeliny oczu głębsze i czarne. Na czole wyryty znak (krzyżyk lub romb) jaśniejszym drewnem, a na policzkach 2–3 nacięcia.
- Maska kończy się na nosie. Niżej widać ciemną skórę i wąsy, a usta zakrywa broda.

## 3. Broda
- Dłuższa (do połowy piersi, ok. 0,45 zamiast 0,36), z większej liczby cieńszych pasm (ok. 50 zamiast 34), lekko falująca: pasma pochylone na przemian.
- Kolory: ciemnoszare u nasady, jaśniejsze, siwe na końcach. Ma nie wyglądać jak biały wachlarz kolców.

## 4. Nogi i buty
- Szare szarawary bufiaste nad kolanem, onuce owinięte rzemieniem na krzyż (dziś są poziome pierścienie) i skórzane buty z wywiniętym czubkiem.
- Nogi mają być widoczne pod połami w spoczynku i w biegu, ale poły nie mogą przenikać przez uda w biegu (sprawdź zrzut `8_bieg`).

## 5. Dłonie
- Mankiety z kulek wyglądają jak kamyki. Zamień je na gładki futrzany wałek (torus, grubość ok. 0,035, kolor kremowy jak brzeg poły).
- Dłoń: prosta pięść z kciukiem zamiast trzech pudełek. Dłoń z toporem musi obejmować trzonek, a lewa ucho latarni.

## 6. Głowa
- Głowa z kapturem jest za duża względem ciała. Zmniejsz ją o 8% (skala węzła `head` 0,92). Uszy kaptura zostają.

## Ograniczenia
- Kat ma najwyżej 40 tys. trójkątów (dziś ok. 28 tys.). Czas klatki w `--test=pomiar` nie może wzrosnąć o więcej niż 0,5 ms.
- Nazwy i położenie stawów zostają, a pozy w `skrypty/kat.gd` muszą dalej pasować: nic nie przenika i nic nie odpada w biegu, ciosie, uniku, bloku, leczeniu i przy śmierci.
- Tarcza zostaje osobnym węzłem `tarcza` (wycina ją eksport po ostatnich trójkątach tułowia, więc nowe części tułowia dodawaj **przed** tarczą w liście części `B`).
- Liczb walki nie ruszasz.

## Gotowe, gdy
- Wszystkie testy z `PROMPT_DLA_CHATGPT.txt` przechodzą.
- W raporcie są zrzuty przed i po: przód, bok, tył, głowa z bliska, bieg i jeden kadr z kamery gry (`1_start` z `--zrzuty`).
- Kat przy watrze wygląda na brązowo-szarego, maska na drewnianą, broda na siwą i długą, a nogi z butami są widoczne.
