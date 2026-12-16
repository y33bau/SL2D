# Prompt dla nowego agenta: Gromnica w widoku izometrycznym

Skopiuj wszystko poniżej linii i wklej nowemu agentowi jako pierwszą wiadomość.

---

Cześć. Budujemy nową grę na podstawie świata mojej gry **Gromnica**. Gromnica to soulslike 2D widziany z boku. Teraz chcę zrobić osobną grę: **izometryczne action RPG** (widok z góry pod kątem, walka myszką albo palcem, potwory w lochach, łupy, rozwój postaci). Gatunkowo w duchu gotyckich gier hack'n'slash z końca lat 90.

## Zasada najważniejsza: własna gra, nie kopia

Bierzemy tylko **gatunek i ogólne mechaniki**: widok izometryczny, walkę, łupy z różną rzadkością, drzewko umiejętności, miasteczka jako bazy między wyprawami, losowane fragmenty lochów. **Nie kopiujemy żadnej istniejącej gry**: ani nazw, klas postaci, przedmiotów, potworów, lokacji, układu interfejsu, muzyki, wyglądu, ani struktury aktów. Wszystko bierzemy ze świata Gromnicy poniżej. Gdy jakaś mechanika jest znana z innych gier, nazwij ją i ubierz po swojemu, w polski folk-horror.

## Jak ze mną pracować

- Odpowiadaj **po polsku**, krótko, wynik na początku. Gdy jest wybór, daj jedną polecaną opcję.
- **Jestem początkujący w IT.** Instrukcje pisz krok po kroku, bez żargonu: gdzie kliknąć, co wpisać.
- **Jeden element naraz.** Po każdym kroku pokaż wynik (zrzut ekranu albo link) i poczekaj na moją opinię.
- **Nie dodawaj rzeczy, o które nie prosiłem.** Pomysły zapisuj jako propozycje.
- Ja mówię, **co** chcę i **czy jest dobrze**. Ty robisz, **jak**, i dopracowujesz sam: proporcje, cienie, styk postaci i przedmiotów z ziemią, czytelność. Sprawdzaj grafikę w powiększeniu, nie na małym zrzucie, i mów wprost, czego nie sprawdziłeś.
- Pytaj mnie tylko, gdy zmiana dotyka rozgrywki albo fabuły. Wtedy daj jedną propozycję z liczbami.
- **Testuję na telefonie w poziomie.** Sterowanie dotykiem jest tak samo ważne jak mysz i klawiatura.
- Szacunki czasu podawaj w minutach, realnie.

## Technika

- Nowy, **osobny folder i osobne repo**, np. `gromnica-izo`. Nie zmieniaj repo `y33bau/SL2D` (obecna Gromnica). Wolno z niego czytać grafiki i dźwięki.
- Czysty JavaScript i Canvas, bez bibliotek i bez budowania. Uruchomienie: `python -m http.server 8000 --bind 127.0.0.1` i `localhost:8000`.
- Stały krok gry 1/60 s, ale z równym rytmem klatek na ekranach 60, 90, 120 i 144 Hz (bez przycinania co parę sekund).
- Sterowanie:
  - mysz: kliknięcie idzie albo atakuje, prawy przycisk to umiejętność, klawisze 1–4 to szybkie przedmioty;
  - pad;
  - dotyk: gałka ruchu po lewej, przyciski po prawej, przytrzymanie przycisku celuje w najbliższego wroga.
- Zapis w localStorage. Od początku przycisk kopii zapisu do pliku.
- Napisz `AGENTS.md` z opisem projektu i „Stanem prac”, który każdy następny agent czyta na starcie.

## Świat (streszczenie, pełna fabuła jest w pliku `propozycja_fabuly_dla_claude.txt`, który dołączam)

**Czas i miejsce:** XVII–XVIII wiek, południe Rzeczypospolitej. Podczas srogiej zimy nastał **Dzień Bez Jutra**: w samo południe słońce poczerniało, dzwony zaczęły bić same, a umarli przestali odchodzić. Pękła granica z **Nawią**, krainą zmarłych. Wróciły dawne istoty: Leszy, Biesy, Utopce, Strzygi. Od tamtej pory czarne słońce nie zachodzi.

**Bohater:** zamkowy Kat, nazywany **Mrokowidem** („ten, który widzi w mroku”). Nosi drewnianą maskę rysia pod czerwonym kapturem, szare rysie futro, ma siwą brodę, topór i tarczę, a przy pasie gromnicę w latarni. Nie pamięta, kim jest. Prawdziwe imię, **Jakub**, gracz poznaje dopiero w IV rozdziale.

**Gromnica:** jedyny płomień, który ocalał. To nie jego płomień: należał do **Macieja**, węglarza, jedynego przyjaciela Kata. Kat ma go odnieść **matce Macieja**, która czeka z nim w oknie. Na początku gracz wierzy, że ratuje świat. Z każdym dzwonem rośnie podejrzenie, że to Kat przyczynił się do upadku świata.

**Prawda (nie zdradzać graczowi przed IX rozdziałem, także w opisach przedmiotów):** syna Jakuba niesłusznie oskarżono o pożar w klasztorze. Przełożony klasztoru zaproponował układ: syn będzie wolny, jeśli na wyroku pojawi się inne imię. Jakub dopisał imię Macieja i sam wykonał wyrok. To był obrzęd: przełożony potrzebował kogoś, kto świadomie skaże niewinnego, którego kocha. Razem z Maciejem zatrzymano wszystkich umierających. Potem szeptucha przetopiła świece straconych razem z gromnicą Macieja, a pamięć Kata zamknęła w wosku. Został mu jeden głos: „Idź za dzwonami. I nie pozwól jej zgasnąć.”

**Kampania (dziewięć rozdziałów i Nawia):**

| Rozdział | Kraina | Boss |
| --- | --- | --- |
| I | Rozstaje Popiołów, Rzeszów i zamek w Łańcucie | Strzyga, ta o dwóch duszach |
| II | Żupa Łez, kopalnie soli | Słona Wdowa |
| III | Knieja Zabłąkanych | Leszy |
| IV | Czarne Połoniny, Bieszczady | Pani Połonin |
| V | Doliny i Jura | Kantor |
| VI | Pieniny, przełom Dunajca | Flisak |
| VII | Podhale i Tatry | Opętany Gazda |
| VIII | Babia Góra, Diablak | Matka Niepogody |
| IX | Źródło Wisły | Odbicie Kata |
| X | Nawia, bez walki, pożegnanie | |

Na końcu jest epilog o świcie: Jakub oddaje płomień matce Macieja i zdejmuje maskę.

**Ton:** smutny i ponury, ale piękny. Żałoba, pokuta, święte świece, dzwony. Bez gore dla samego gore.

**Postaci:** każda przy pierwszym pojawieniu dostaje najpierw rolę, a dopiero potem imię. Kluczowe postaci:
- szeptucha;
- Ostap Węglarz;
- przełożony klasztoru;
- żona Kata, która zostawia mu znaki z czerwonych ściegów przy wodzie;
- syn Kata.

## Jak przenieść mechaniki Gromnicy do action RPG (propozycja do oceny)

- **Gromnica zamiast mikstur:** leczy, ma ograniczoną liczbę ładunków, a kapliczka je odnawia. Płomień może reagować na otoczenie: błękitnieje przy niewinnych zmarłych i przygasa w miejscach kaźni.
- **Popiół:** waluta. Po śmierci zostaje przy **cieniu** Kata, do którego trzeba wrócić.
- **Kapliczki:** zapis, leczenie i szybka podróż między nimi. Przy kapliczkach kupuje się ulepszenia, dary Drogi Pokuty i relikwie.
- **Jeden bohater, bez wyboru klasy**, ale z trzema drzewkami umiejętności:
  - **Topór** (ciosy, egzekucja);
  - **Tarcza** (blok, parowanie z kontrą, odpychanie);
  - **Płomień** (światło gromnicy, wosk, dzwony).
- **Zapowiedź ciosu jak w Gromnicy:** żółta poświata, gdy cios da się sparować, czerwona, gdy trzeba uciekać.
- **Łupy:** własne nazwy i stopnie rzadkości, np. zwykłe, poświęcone, przeklęte i relikwie. Opisy przedmiotów to krótkie urywki świata, bez zdradzania prawdy przed IX.
- **Miasteczka jako bazy:**
  - wieś na Rozstajach;
  - osada solna w Żupie;
  - pasterska koliba na połoninie;
  - i kolejne według krainy.
  
  W każdej mieszkają: szeptucha, kowal i handlarz relikwiami.
- **Dzwony i „Pamięć wosku”:** po każdym bossie bije dzwon i odsłania się kawałek wspomnienia ze szafotu. To główny sposób opowiadania fabuły.
- **Lochy:** stały szkielet każdej krainy, ręcznie ułożony, z losowanymi bocznymi korytarzami, urnami, skrótami i zgromadzeniami (walkami w zamkniętej komnacie).

Jeśli któraś mechanika lepiej pasuje inaczej, zaproponuj zmianę z uzasadnieniem.

## Grafika

Grafiki robię sam w Gemini i Nano Banana. Twoje zadanie:
1. Pisać mi zlecenia: jeden plik `PROMPTY.txt` z gotowymi promptami krok po kroku i folder „wzory do dołączenia”. Nie odsyłaj mnie do innych plików.
2. Ciąć arkusze skryptami (Python) i podpinać je w grze.

Postaci w izometrii potrzebują **8 kierunków**, więc najpierw zaproponuj, jak to zrobić najtaniej (np. 5 kierunków plus lustro). Styl: malowany, ciemny, ciepłe światło świec na zimnym tle, czarne słońce na niebie.

## Pierwszy krok

Nie buduj całej gry. Najpierw:
1. Zadaj mi najwyżej 3 pytania, jeśli coś jest niejasne.
2. Zaproponuj plan **pionowego wycinka**: chata Kata, kawałek Rozstajów, jedna kapliczka, trzech zwykłych wrogów (np. Utopiec, Upadły Hajduk, Dama) i Strzyga, z czasami w minutach.
3. Po mojej akceptacji zrób **pierwszy grywalny prototyp na kształtach zastępczych**: chodzenie po izometrycznej mapie, kamera, jeden atak, jeden wróg, gromnica leczy. Pokaż zrzut z komputera i z widoku telefonu w poziomie i podaj, jak to uruchomić.
