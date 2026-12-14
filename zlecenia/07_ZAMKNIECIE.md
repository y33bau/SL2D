# G. Zamknięcie gry

## G1. Księga dróg i Próby bossów

`szlak.html` i `proby.html` znają tylko krainy I–IV. Uzupełnij je w tym samym układzie.

**Księga dróg.** Dodaj Jurę, Pieniny, Tatry oraz Źródło Wisły (VIII i IX na jednej mapie). Nazwy miejsc i pola weź z `AREAS` w `game.js`. Dla każdego miejsca jedno zdanie o drodze i jedno o przeciwniku. Nawii i epilogu nie pokazuj. O fabule napisz najwyżej to, co gracz widzi przed bossem danej krainy.

**Próby.** Dodaj Kantora, Flisaka, Gazdę, Matkę Niepogody i Odbicie.

1. Gazda i Odbicie: `index.html?proba=1#tatry` i `index.html?proba=1#zrodlo`, druga faza przez `proba=2`. Sprawdź, czy działają, i dopiero potem dodaj odnośniki.
2. Kantor, Flisak i Matka potrzebują wejścia prosto na arenę. Teraz `passage` jest wyłączone w próbach (`!practice&&…`). Dodaj adresy `?proba=1&arena=kantor`, `flisak` i `matka`. `proba=2` ustawia połowę zdrowia i drugą fazę.
3. Próba nie zapisuje niczego w kampanii i nie pokazuje kwestii fabularnych.
4. Dziewięć kart: 3×3 na komputerze, dwie kolumny z przewijaniem na telefonie.

**Gotowe, gdy:** każdy z osiemnastu odnośników uruchamia właściwą walkę, a zapis kampanii przed próbą i po niej jest identyczny.

## G2. Pełne przejście i balans

Najpierw ty, potem autor.

1. Nowa pokuta w oknie prywatnym. Przejdź od I do epilogu. Na szlaku wolno użyć nietykalności, ale każdą walkę z bossem wygraj raz bez niej.
2. Po każdej krainie zapisz w `zlecenia/PRZEJSCIE.md`: czas, śmierci, popiół na końcu, ulepszenia, czas walki z bossem i błędy.
3. Cele: walka z bossem trwa 60–150 s, popiół starcza na jedno lub dwa ulepszenia na krainę, a gracz z jednym ulepszeniem na krainę może wygrać każdą walkę.
4. Zmieniaj tylko zdrowie bossów i nagrody w popiele, najwyżej o 20% naraz. Nie zmieniaj czasów zapowiedzi. Zapisz: było, jest, dlaczego. Po zmianie w `areny.js` uruchom `node zlecenia/wzory/test_aren.cjs areny.js`.
5. Sprawdź zapisy w trzech przypadkach: nowa pokuta, stary zapis Tatr sprzed Jury oraz powrót do V po ukończeniu VI.
6. Przejrzyj wszystkie teksty: polskie znaki, imiona (Maciej, Jakub, Ostap, Strzygowid), kolejność dzwonów I–IX, brak zdrady zakończenia przed IX.
7. Wczytaj grę przy każdej kapliczce w każdej krainie i postój 12 s bez ruchu. Nikt nie może trafić Kata. Jeśli trafia, odsuń tego wroga.

**Gotowe, gdy:** tabela jest pełna, a autor przeszedł grę i napisał, co poprawić.

## G3. Wydanie 1.0

Zacznij po akceptacji autora po G2.

1. Przygotuj autorowi krótką listę do sprawdzenia na prawdziwym telefonie i padzie: ruch, skok, atak, parowanie, leczenie, przytrzymanie w IX i X, pauza, pełny ekran, powrót po zablokowaniu telefonu.
2. Wypisz pliki z `assets/`, do których nic się nie odwołuje. Pokaż listę autorowi. Nie kasuj bez zgody.
3. Przy wolnym łączu pokaż „Zapalam gromnicę…”, dopóki nie wczytają się obrazy startowe krainy.
4. `README.md`: opis gry po polsku i krótko po angielsku, sterowanie, uruchomienie, autorzy, licencje czcionek i dźwięków. `CZYTAJ.md`: opis dla gracza bez zdradzania końca.
5. `AGENTS.md`: skróć „Stan prac” do jednej strony. Starsze wpisy przenieś do `HISTORIA.md`.
6. Po zgodzie autora scal z `main`, wyślij na GitHub i oznacz wersję `v1.0`. Miejsce publikacji wybiera autor.
