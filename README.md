# Kenexer Vibe

Program uruchamiany z poziomu przeglądarki, który służy do rysowania za pomocą wpisywanych komend.

Jest to vibe kodowany remake aplikacji Kenexer, którą wiele lat temu napisałem w Microsoft Small Basic.

## Uruchamianie

### Wersja online
Aby się pobawić, wystarczy wejść na stronę https://kenexgro.github.io/kenexer-vibe/

### Wersja offline (Windows, Linux, macOS)
Aplikację można też pobrać na komputer i uruchamiać bez dostępu do internetu. Służą do tego skrypty pobierające:

- **Windows:** [download-windows.ps1](download-windows.ps1) (PowerShell)
- **Linux/macOS:** [download-unix.sh](download-unix.sh) (Bash; wymaga `curl` lub `wget`)

Instrukcja:
1. Pobierz skrypt przeznaczony dla swojego systemu i zapisz go w wybranym folderze.
2. Uruchom skrypt:
   - Windows: `powershell -ExecutionPolicy Bypass -File download-windows.ps1`
   - Linux/macOS: `chmod +x download-unix.sh && ./download-unix.sh` (ewentualnie `bash download-unix.sh`)
3. Skrypt pobierze pliki aplikacji (`index.html`, `styles.css`, `script.js`, `README.md`, `LICENSE`) do folderu, w którym się znajduje. Przy kolejnych uruchomieniach porówna pliki z wersją na GitHubie i pobierze tylko zmienione.
4. Otwórz plik `index.html` w przeglądarce — aplikacja zadziała offline.

Internet jest potrzebny tylko podczas pobierania i aktualizacji plików przez skrypt.

## Proces tworzenia programu

Pierwsza wersja Kenexer Vibe była vibe kodowana lokalnie na moim komputerze za pomocą programu LM Studio Bionic oraz modelu Mistral 5 Nano. Proces ten był jednak dość uciążliwy z powodu ograniczonego kontekstu - już przy 15K pojawiały się problemy. Późniejsze zmiany były robione przez oficjalną stronę Mistrala. 

## Sposób użycia

Program dzieli się na dwie kolumny. Z lewej strony wpisujesz komendy oraz ustawiasz parametry. Z prawej strony jest płótno, na którym pojawiają się kształty dodane przez Ciebie.

Położenie rysowanych obiektów określasz za pomocą współrzędnych X i Y, gdzie punkt (0,0) znajduje się w lewym-górnym rogu płótna.

Wpisz "pomoc" i naciśnij Enter, aby wyświetlić listę dostępnych komend.

## Dostępne komendy

Interakcja z aplikacją dzieli się na **komendy** oraz **parametry**. Najpierw wpisujesz komendę (np. `21` lub `autorzy`), a aplikacja może poprosić o podanie parametrów (np. współrzędnych, koloru hex czy grubości pisaka). W historii poleceń komendy i parametry są wizualnie rozróżniane kolorami:

- **Komendy** — kolor `#55b3fb` (niebieski), np. `21`, `autorzy`.
- **`pomoc`** (niezależnie od wielkości liter) — kolor `#9e5ec8` (fioletowy).
- **Parametry** — kolor `#57b961` (zielony), np. współrzędne, kolory hex, grubość pisaka.
- **`anuluj`** (wpisane w celu przerwania operacji, niezależnie od wielkości liter) — kolor `#c8a573` (beżowy).

### SŁOWNE KOMENDY:

#### pomoc - wyświetl pomoc

Wyświetla listę komend dotyczących ustawień i kształtów. Wielkość liter nie ma znaczenia, więc działają też wpisy `Pomoc` i `POMOC`.

#### autorzy - wyświetl autorów programu

Wyświetla listę autorów. Wielkość liter nie ma znaczenia. Można też wpisać `autor`.

### OPERACJE:

#### 00 - cofnij ostatnią operację

Cofna ostatnią wykonaną operację — może to być narysowanie kształtu lub zmiana ustawienia (kolor tła, pędzla lub pisaka, grubość pisaka). Historia sięga maksymalnie 69 kroków wstecz; gdy limit zostanie przekroczony, najstarsze kroki są scalane w punkt odniesienia. Wpisanie `00`, gdy nie ma nic do cofnięcia, wyświetla stosowny komunikat.

#### 01 - przywróć cofniętą operację

Przywraca operację cofniętą komendą `00`. Działa analogicznie do komendy `00`, ale w przeciwnym kierunku. Wykonanie nowej operacji po cofnięciu usuwa historię przywracania.

### USTAWIENIA:

#### 10 - wyświetl aktualne wartości parametrów dla komend z jedynką z przodu

Pozwala sprawdzić aktualne: kolor tła, kolor pędzla, kolor pisaka oraz grubość pisaka w pikselach.

#### 11 - zmień kolor tła płótna

Prosi o podanie nowego koloru tła płótna. Można wpisać kolor z znakiem `#` (np. `#1510c7`) albo bez niego (np. `1510c7`). Obsługiwane są zapisy hex: 3-, 4-, 6- i 8-cyfrowe. W trybie oczekiwania na kolor wpisz `anuluj`, aby przerwać zmianę — tło pozostaje bez zmian. Wielkość liter nie ma znaczenia, więc działają też wpisy `Anuluj` i `ANULUJ`. Informacja o możliwości anulowania jest wyświetlana po komendzie `11` oraz po podaniu nieprawidłowego koloru.

#### 12 - zmień kolor pędzla

Prosi o podanie nowego koloru pędzla i zapisuje go w zmiennej `brushColor`. Obsługuje te same zapisy hex oraz anulowanie wpisem `anuluj` jak komenda `11`.

#### 13 - zmień kolor pisaka

Prosi o podanie nowego koloru pisaka i zapisuje go w zmiennej `penColor`. Obsługuje te same zapisy hex oraz anulowanie wpisem `anuluj` jak komenda `11`.

#### 14 - zmień grubość pisaka

Prosi o podanie nowej grubości pisaka w pikselach i zapisuje ją w zmiennej `penWidth`. Akceptuje liczby całkowite i ułamkowe, zarówno z przecinkiem (`1,5`), jak i z kropką (`1.5`). Grubość musi być dodatnia. W trybie oczekiwania na wartość wpisz `anuluj`, aby przerwać zmianę.

### KSZTAŁTY:

#### 21 - narysuj linię prostą

Prosi kolejno o współrzędne X i Y początku oraz X i Y końca linii, a następnie rysuje linię prostą na płótnie. Współrzędne mogą być ujemne; akceptowane są liczby całkowite i ułamkowe z przecinkiem lub kropką. Linia używa aktualnego koloru pisaka (`penColor`) i aktualnej grubości pisaka (`penWidth`). Podczas podawania dowolnej współrzędnej można wpisać `anuluj`, `Anuluj` lub `ANULUJ`, aby przerwać rysowanie linii i wrócić do oczekiwania na nową komendę. Informacja o możliwości anulowania jest wyświetlana po podaniu nieprawidłowej współrzędnej.

#### 220 - narysuj prostokąt bez wypełnienia

Prosi kolejno o współrzędne X i Y pierwszego rogu oraz X i Y przeciwległego rogu, a następnie rysuje prostokąt z obwódką (`Stroke`) bez wypełnienia (`Fill`), czyli pusty w środku. Obwódka używa aktualnego koloru pisaka (`penColor`) i aktualnej grubości pisaka (`penWidth`). Obsługuje te same formaty współrzędnych i anulowanie wpisem `anuluj` co komenda `21`.

#### 221 - narysuj prostokąt z wypełnieniem

Prosi kolejno o współrzędne X i Y pierwszego rogu oraz X i Y przeciwległego rogu, a następnie rysuje prostokąt. Wypełnienie (`Fill`) używa aktualnego koloru pędzla (`brushColor`), obwódka (`Stroke`) aktualnego koloru pisaka (`penColor`), a grubość obwódki aktualnej grubości pisaka (`penWidth`). Obsługuje te same formaty współrzędnych i anulowanie wpisem `anuluj` co komenda `21`.

#### 230 - narysuj elipsę bez wypełnienia

Prosi kolejno o współrzędne X i Y środka elipsy oraz promień X i promień Y, a następnie rysuje elipsę z obwódką (`Stroke`) bez wypełnienia (`Fill`), czyli pustą w środku. Obwódka używa aktualnego koloru pisaka (`penColor`) i aktualnej grubości pisaka (`penWidth`). Obsługuje te same formaty współrzędnych i anulowanie wpisem `anuluj` co komenda `21`.

#### 231 - narysuj elipsę z wypełnieniem

Prosi kolejno o współrzędne X i Y środka elipsy oraz promień X i promień Y, a następnie rysuje elipsę. Wypełnienie (`Fill`) używa aktualnego koloru pędzla (`brushColor`), obwódka (`Stroke`) aktualnego koloru pisaka (`penColor`), a grubość obwódki aktualnej grubości pisaka (`penWidth`). Obsługuje te same formaty współrzędnych i anulowanie wpisem `anuluj` co komenda `21`.

#### 240 - narysuj trójkąt bez wypełnienia

Prosi kolejno o współrzędne X i Y trzech wierzchołków trójkąta, a następnie rysuje trójkąt z obwódką (`Stroke`) bez wypełnienia (`Fill`), czyli pusty w środku. Obwódka używa aktualnego koloru pisaka (`penColor`) i aktualnej grubości pisaka (`penWidth`). Obsługuje te same formaty współrzędnych i anulowanie wpisem `anuluj` co komenda `21`.

#### 241 - narysuj trójkąt z wypełnieniem

Prosi kolejno o współrzędne X i Y trzech wierzchołków trójkąta, a następnie rysuje trójkąt. Wypełnienie (`Fill`) używa aktualnego koloru pędzla (`brushColor`), obwódka (`Stroke`) aktualnego koloru pisaka (`penColor`), a grubość obwódki aktualnej grubości pisaka (`penWidth`). Obsługuje te same formaty współrzędnych i anulowanie wpisem `anuluj` co komenda `21`.
