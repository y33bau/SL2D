# Raport z pełnego przejścia i balansu (G2)

14 grudnia 2026, Claude. Zadanie G2 z pliku `07_ZAMKNIECIE.md`.

## Najważniejsze

- Grę da się przejść od nowej pokuty do napisów. Nie było błędów w konsoli ani brakujących plików.
- Bossowie padali za szybko, często w 25–35 s. Teraz walka trwa zwykle 45–100 s.
- Wszystkie ulepszenia dało się kupić już w III krainie. Teraz wystarcza na około 2–3 zakupy na krainę, a komplet jest dopiero przy źródle Wisły.
- Na trzech arenach (Kantor, Flisak, Matka Niepogody) ulepszenia ataku nie działały. Teraz działają.
- Przy 11 kapliczkach wróg bił stojącego Kata. Teraz przy żadnej.

## Jak to sprawdziłem

Grał automat, czyli program, który naciska te same klawisze co gracz. Na szlaku był nietykalny. W walkach z bossami grał bez ułatwień, z opóźnieniem reakcji i pomyłkami, na trzech poziomach: słaby, przeciętny i sprawny.

**Automat to nie człowiek.** Zna ruchy bossów i nie gubi się na mapie. Jego czasy szlaku to sam bieg najkrótszą drogą. Prawdziwy gracz będzie grał dłużej i częściej zginie. Dlatego ostatnie słowo o trudności należy do ciebie.

## Przejście krain

Nowa pokuta, gracz przeciętny, końcowe ustawienia. Automat pomijał większość urn. Ani razu nie zginął, także w drugim pełnym przejściu jako gracz słaby.

Kolejność ulepszeń w tabeli: zdrowie / topór / gromnice / wytrzymałość.

| Kraina | Szlak | Walka z bossem | Śmierci | Zdrowie po walce | Ulepszenia przed bossem | Popiół na końcu |
| --- | --- | --- | --- | --- | --- | --- |
| I Rozstaje i Łańcut | 134 s * | Strzyga 104 s | 0 | 70 / 120 | 1 / 0 / 0 / 1 | 2235 |
| II Żupa Łez | 90 s | Słona Wdowa 53 s | 0 | 90 / 120 | 1 / 1 / 1 / 2 i dary | 1855 |
| III Knieja | 149 s | Leszy 45 s | 0 | 117 / 140 | 2 / 2 / 1 / 2 i dary | 2229 |
| IV Połoniny | 191 s | Pani Połonin 51 s | 0 | 64 / 140 | 2 / 2 / 2 / 2 i dary | 3277 |
| V Jura | 194 s | Kantor 55 s | 0 | 140 / 140 | 2 / 2 / 2 / 3 i dary | 3291 |
| VI Pieniny | 197 s | Flisak 54 s | 0 | 112 / 160 | 3 / 3 / 2 / 3 i dary | 1063 |
| VII Tatry | 208 s | Opętany Gazda 55 s | 0 | 81 / 160 | 3 / 3 / 3 / 3 i dary | 5951 |
| VIII Diablak | 93 s | Matka Niepogody 59 s | 0 | 137 / 160 | 3 / 3 / 3 / 3 i dary | 1907 ** |
| IX Źródło Wisły | 91 s | Odbicie 65 s | 0 | 118 / 160 | 3 / 3 / 3 / 3 i dary | 6927 |

\* bez pokoi zamku. \*\* popiół przed walką.

## Siła bossów

Zdrowie podnosiłem krokami po najwyżej 20% i po każdym kroku mierzyłem walki. Leszego i Panią Połonin na końcu osłabiłem, bo byli za trudni dla słabszego gracza. Czasów zapowiedzi ciosów i obrażeń nie zmieniałem.

| Boss | Było | Jest | Czas walki przed zmianą | Czas teraz | Słaby gracz wygrywa |
| --- | --- | --- | --- | --- | --- |
| Strzyga | 560 | 960 | 33 s | 84 s | 10 z 10 |
| Słona Wdowa | 560 | 960 | 48 s | 83 s | 10 z 10 |
| Leszy | 760 | 1090 | 41 s | 60 s | 10 z 10 |
| Pani Połonin | 880 | 1510 | 33 s | 68 s | 6 z 10 |
| Kantor | 640 | 1870 | 28 s | 91 s | 10 z 10 |
| Flisak | 720 | 1470 | 31 s | 75 s | 10 z 10 |
| Opętany Gazda | 990 | 2020 | 37 s | 74 s | 10 z 10 |
| Matka Niepogody | 900 | 2200 | 28 s | 90 s | 10 z 10 |
| Odbicie | 1050 | 2170 | 36 s | 80 s | 10 z 10 |

Czasy dotyczą gracza przeciętnego z jednym ulepszeniem na krainę. To postać oszczędna, czyli trudniejszy wariant. Czasy przed zmianą mierzyłem po naprawie ulepszeń na arenach, z postacią o około jedno ulepszenie silniejszą, więc porównanie jest przybliżone.

Pani Połonin jest najtrudniejsza. Przeciętny gracz z tak słabą postacią wygrał 7 z 10 prób. Z ulepszeniami, na które naprawdę starcza popiołu, słaby wygrał 9 z 10, a przeciętny 10 z 10.

**Odstępstwo od planu:** plan zakładał walki po 60–150 s. Mocna postać kończy większość walk w 45–65 s. Nie podnosiłem zdrowia wyżej, bo prosiłeś o lekkie wyzwanie.

## Ceny

| Zakup | Było | Jest |
| --- | --- | --- |
| Wzmocnij ciało | 120 / 250 / 380 | 400 / 1200 / 2600 |
| Naostrz topór | 150 / 310 / 470 | 500 / 1400 / 3000 |
| Ulej gromnicę | 200 / 400 / 600 | 500 / 1500 / 3000 |
| Pogłęb oddech | 120 / 250 / 380 | 350 / 1000 / 2200 |
| Dary w każdej drodze | 100 / 240 / 480 | 500 / 1400 / 3000 |

Dlaczego: przy starych cenach wszystko kosztowało 6090 popiołu, a automat miał na końcu ponad 32 tysiące bez zastosowania. Plan pozwalał zmieniać tylko zdrowie bossów i nagrody. Ceny zmieniłem za twoją zgodą. Nagrody zostały te same, więc kwoty przy urnach i w rozmowach nadal się zgadzają.

Kupione wcześniej ulepszenia i dary zostają w zapisach.

## Naprawione błędy

1. **Ulepszenia na arenach.** „Naostrz topór”, Pęknięty różaniec i dar trzeciego ciosu nie działały na Kantora, Flisaka i Matkę Niepogody.
2. **Niebezpieczne kapliczki.** Odsunąłem 11 wrogów: dwóch w Żupie, dwóch w Kniei, jednego na Połoninach, trzech w Jurze, dwóch w Pieninach i jednego w Tatrach.
3. **Stary zapis Tatr sprzed Jury.** Gracz, który wrócił do IV i przeszedł V i VI, tracił postęp w Tatrach. Teraz zachowuje kapliczki i popiół.
4. **Tytuł Strzygi** był zapisany raz małą, raz wielką literą. Ujednoliciłem.

## Pozostałe sprawdzenia

- **Kapliczki:** wszystkie 46, po 40 s bez ruchu, także po ponownym wczytaniu strony. Nikt nie trafił Kata.
- **Zapisy:** nowa pokuta, stary zapis Tatr, powrót do V po ukończeniu VI oraz uszkodzony zapis. Postęp i popiół się zgadzają, a uszkodzony zapis zaczyna krainę od nowa.
- **Teksty:** polskie znaki, imiona i kolejność dzwonów I–IX są poprawne. Nic nie zdradza zakończenia przed IX.
- **Nawia i epilog:** osobne przejście od dziewiątego dzwonu przez wszystkie pokoje do menu o świcie.
- **Nowe ceny na ekranie:** mieszczą się na komputerze i na ekranie wielkości telefonu (844×390).
- **G1 Codexa:** przeczytałem zmiany i połączyłem z tą wersją. Pięć prób bossów wygranych bez błędów, w tym trzy nowe areny.

## Czego nie sprawdziłem

- Prawdziwego telefonu i pada.
- Dźwięku i muzyki ze słuchu.
- Walk samym dotykiem.
- Tego, jak trudność odczuwa człowiek.

## Co sprawdzić samemu

Zagraj I krainę i Strzygę, a potem Panią Połonin w IV. To najlepszy test trudności. Jeśli któraś walka jest za długa albo za ciężka, napisz tylko, która.
