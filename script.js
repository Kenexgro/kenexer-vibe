const form = document.querySelector("#command-form");
const input = document.querySelector("#command-input");
const history = document.querySelector("#terminal-history");
const canvas = document.querySelector("#drawing-canvas");
const canvasPanel = document.querySelector(".canvas-panel");
const context = canvas.getContext("2d");
const inputLabel = document.querySelector('label[for="command-input"]');
const scrollbar = document.querySelector("#history-scrollbar");
const scrollbarThumb = document.querySelector("#history-scrollbar-thumb");
const commandHint = document.querySelector("#command-hint");

let pendingColorCommand = null;
let isAwaitingPenWidth = false;
let pendingDrawingCommand = null;
let backgroundColor = "#cfcfcf";
let brushColor = "#494949";
let penColor = "#000000";
let penWidth = 5;
let scrollDrag = null;

const lineCoordinatePrompts = [
  "Podaj współrzędną X początku linii",
  "Podaj współrzędną Y początku linii",
  "Podaj współrzędną X końca linii",
  "Podaj współrzędną Y końca linii",
];

const rectangleCoordinatePrompts = [
  "Podaj współrzędną X pierwszego rogu prostokąta",
  "Podaj współrzędną Y pierwszego rogu prostokąta",
  "Podaj współrzędną X przeciwległego rogu prostokąta",
  "Podaj współrzędną Y przeciwległego rogu prostokąta",
];

const ellipseCoordinatePrompts = [
  "Podaj współrzędną X środka elipsy",
  "Podaj współrzędną Y środka elipsy",
  "Podaj promień X elipsy",
  "Podaj promień Y elipsy",
];

const triangleCoordinatePrompts = [
  "Podaj współrzędną X pierwszego wierzchołka trójkąta",
  "Podaj współrzędną Y pierwszego wierzchołka trójkąta",
  "Podaj współrzędną X drugiego wierzchołka trójkąta",
  "Podaj współrzędną Y drugiego wierzchołka trójkąta",
  "Podaj współrzędną X trzeciego wierzchołka trójkąta",
  "Podaj współrzędną Y trzeciego wierzchołka trójkąta",
];

const colorCommands = {
  "11": {
    label: "tła",
    inputLabel: "Wpisz kolor tła",
    setColor(color) {
      backgroundColor = color;
      canvasPanel.style.backgroundColor = color;
    },
  },
  "12": {
    label: "pędzla",
    inputLabel: "Wpisz kolor pędzla",
    setColor(color) {
      brushColor = color;
    },
  },
  "13": {
    label: "pisaka",
    inputLabel: "Wpisz kolor pisaka",
    setColor(color) {
      penColor = color;
    },
  },
};

function updateScrollbar() {
  const viewportHeight = history.clientHeight;
  const contentHeight = history.scrollHeight;
  const hasOverflow = contentHeight > viewportHeight + 1;

  scrollbar.classList.toggle("is-visible", hasOverflow);

  if (!hasOverflow || viewportHeight <= 0) {
    scrollbarThumb.style.height = "0px";
    scrollbarThumb.style.transform = "translateY(0)";
    return;
  }

  const trackHeight = scrollbar.clientHeight;
  if (trackHeight <= 0) {
    scrollbarThumb.style.height = "0px";
    return;
  }

  const thumbHeight = Math.min(
    trackHeight,
    Math.max(24, trackHeight * (viewportHeight / contentHeight)),
  );
  const maxThumbOffset = trackHeight - thumbHeight;
  const maxScrollTop = contentHeight - viewportHeight;
  const scrollProgress = maxScrollTop > 0
    ? Math.min(1, Math.max(0, history.scrollTop / maxScrollTop))
    : 0;
  const thumbOffset = maxThumbOffset * scrollProgress;

  scrollbarThumb.style.height = `${thumbHeight}px`;
  scrollbarThumb.style.transform = `translateY(${thumbOffset}px)`;
}

function addHistoryEntry(text, type) {
  const entry = document.createElement("p");
  entry.className = `history-entry history-${type}`;
  entry.textContent = text;
  history.append(entry);
  history.scrollTop = history.scrollHeight;
  updateScrollbar();
}

function normalizeHexColor(value) {
  const color = value.startsWith("#") ? value : `#${value}`;
  const hexPattern = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
  return hexPattern.test(color) ? color : null;
}

function normalizePenWidth(value) {
  const normalizedValue = value.replace(",", ".");
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalizedValue)) {
    return null;
  }

  const width = Number(normalizedValue);
  return Number.isFinite(width) && width > 0 ? width : null;
}

function normalizeCoordinate(value) {
  const normalizedValue = value.replace(",", ".");
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalizedValue)) {
    return null;
  }

  const coordinate = Number(normalizedValue);
  return Number.isFinite(coordinate) ? coordinate : null;
}

function setInputMode(mode) {
  const isParameter = mode === "parameter";
  input.placeholder = isParameter ? "Ustaw parametr" : "Wpisz komendę";
  commandHint.innerHTML = isParameter
    ? '<span class="hint-anuluj">anuluj</span> - wycofaj się'
    : '<span class="hint-pomoc">pomoc</span> - lista komend';
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const command = input.value.trim();
  const normalizedCommand = command.toLowerCase();
  if (!command) return;

  const isAwaitingParameter =
    pendingColorCommand !== null || isAwaitingPenWidth || pendingDrawingCommand !== null;

  let entryType = "command";
  if (isAwaitingParameter) {
    entryType = normalizedCommand === "anuluj" ? "anuluj" : "parameter";
  } else if (normalizedCommand === "pomoc") {
    entryType = "pomoc";
  }

  addHistoryEntry(command, entryType);

  if (pendingColorCommand) {
    const colorCommand = colorCommands[pendingColorCommand];

    if (normalizedCommand === "anuluj") {
      pendingColorCommand = null;
      setInputMode("command");
      inputLabel.textContent = "Wpisz komendę";
      addHistoryEntry(`Anulowano zmianę koloru ${colorCommand.label}.`, "output");
    } else {
      const color = normalizeHexColor(command);

      if (!color) {
        addHistoryEntry(
          'Nieprawidłowy kolor. Podaj kolor w formacie hex np. #1510c7.',
          "output",
        );
        input.value = "";
        input.focus();
        return;
      }

      colorCommand.setColor(color);
      addHistoryEntry(
        `Ustawiono nowy kolor ${colorCommand.label}: ${color}.`,
        "output",
      );
      pendingColorCommand = null;
      setInputMode("command");
      inputLabel.textContent = "Wpisz komendę";
    }
  } else if (isAwaitingPenWidth) {
    if (normalizedCommand === "anuluj") {
      isAwaitingPenWidth = false;
      setInputMode("command");
      inputLabel.textContent = "Wpisz komendę";
      addHistoryEntry("Anulowano zmianę grubości pisaka.", "output");
    } else {
      const width = normalizePenWidth(command);

      if (width === null) {
        addHistoryEntry(
          'Nieprawidłowa grubość. Podaj dodatnią liczbę pikseli np. 2 lub 1,5 (można też użyć kropki).',
          "output",
        );
        input.value = "";
        input.focus();
        return;
      }

      penWidth = width;
      context.lineWidth = penWidth;
      isAwaitingPenWidth = false;
      setInputMode("command");
      inputLabel.textContent = "Wpisz komendę";
      addHistoryEntry(
        `Ustawiono nową grubość pisaka: ${penWidth} px.`,
        "output",
      );
    }
  } else if (pendingDrawingCommand) {
    const shapeType = pendingDrawingCommand.type;
    const coordinatePrompts = shapeType === "rectangle"
      ? rectangleCoordinatePrompts
      : shapeType === "ellipse"
        ? ellipseCoordinatePrompts
        : shapeType === "triangle"
          ? triangleCoordinatePrompts
          : lineCoordinatePrompts;

    if (normalizedCommand === "anuluj") {
      pendingDrawingCommand = null;
      setInputMode("command");
      inputLabel.textContent = "Wpisz komendę";
      const shapeName = shapeType === "rectangle"
        ? "prostokąta"
        : shapeType === "ellipse"
          ? "elipsy"
          : shapeType === "triangle"
            ? "trójkąta"
            : "linii";
      addHistoryEntry(
        `Anulowano rysowanie ${shapeName}.`,
        "output",
      );
    } else {
      const coordinate = normalizeCoordinate(command);

      if (coordinate === null) {
        addHistoryEntry(
          'Nieprawidłowa współrzędna. Podaj liczbę, np. 10, -5 lub 1,5.',
          "output",
        );
        input.value = "";
        input.focus();
        return;
      }

      pendingDrawingCommand.coordinates.push(coordinate);
      pendingDrawingCommand.promptIndex += 1;

      if (pendingDrawingCommand.promptIndex === coordinatePrompts.length) {
        const coords = [...pendingDrawingCommand.coordinates];
        const fill = pendingDrawingCommand.fill;

        context.save();
        context.lineWidth = penWidth;
        context.beginPath();

        if (shapeType === "rectangle") {
          const [startX, startY, endX, endY] = coords;
          context.fillStyle = brushColor;
          context.strokeStyle = penColor;
          context.rect(startX, startY, endX - startX, endY - startY);
          if (fill) {
            context.fill();
          }
          context.stroke();
        } else if (shapeType === "ellipse") {
          const [startX, startY, endX, endY] = coords;
          const centerX = startX;
          const centerY = startY;
          const radiusX = Math.abs(endX);
          const radiusY = Math.abs(endY);
          context.fillStyle = brushColor;
          context.strokeStyle = penColor;
          context.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
          if (fill) {
            context.fill();
          }
          context.stroke();
        } else if (shapeType === "triangle") {
          const [x1, y1, x2, y2, x3, y3] = coords;
          context.fillStyle = brushColor;
          context.strokeStyle = penColor;
          context.moveTo(x1, y1);
          context.lineTo(x2, y2);
          context.lineTo(x3, y3);
          context.closePath();
          if (fill) {
            context.fill();
          }
          context.stroke();
        } else {
          const [startX, startY, endX, endY] = coords;
          context.strokeStyle = penColor;
          context.moveTo(startX, startY);
          context.lineTo(endX, endY);
          context.stroke();
        }

        context.restore();

        pendingDrawingCommand = null;
        setInputMode("command");
        inputLabel.textContent = "Wpisz komendę";
        if (shapeType === "rectangle") {
          addHistoryEntry(
            `Narysowano prostokąt od (${coords[0]}, ${coords[1]}) do (${coords[2]}, ${coords[3]}).`,
            "output",
          );
        } else if (shapeType === "ellipse") {
          addHistoryEntry(
            `Narysowano elipsę o środku (${coords[0]}, ${coords[1]}) i promieniach (${Math.abs(coords[2])}, ${Math.abs(coords[3])}).`,
            "output",
          );
        } else if (shapeType === "triangle") {
          addHistoryEntry(
            `Narysowano trójkąt o wierzchołkach (${coords[0]}, ${coords[1]}), (${coords[2]}, ${coords[3]}), (${coords[4]}, ${coords[5]}).`,
            "output",
          );
        } else {
          addHistoryEntry(
            `Narysowano linię z (${coords[0]}, ${coords[1]}) do (${coords[2]}, ${coords[3]}).`,
            "output",
          );
        }
      } else {
        const prompt = coordinatePrompts[pendingDrawingCommand.promptIndex];
        addHistoryEntry(prompt, "output");
        setInputMode("parameter");
        inputLabel.textContent = prompt;
      }
    }
  } else if (normalizedCommand === "pomoc") {
    addHistoryEntry(
      `USTAWIENIA:
10 - pokaż aktualne: kolor tła, kolor pędzla, kolor pisaka oraz grubość pisaka w pikselach
11 - zmień kolor tła płótna
12 - zmień kolor pędzla
13 - zmień kolor pisaka
14 - zmień grubość pisaka

KSZTAŁTY:
21 - narysuj linię prostą
220 - narysuj prostokąt bez wypełnienia
221 - narysuj prostokąt z wypełnieniem
230 - narysuj elipsę bez wypełnienia
231 - narysuj elipsę z wypełnieniem
240 - narysuj trójkąt bez wypełnienia
241 - narysuj trójkąt z wypełnieniem`,
      "output",
    );
  } else if (normalizedCommand === "autor" || normalizedCommand === "autorzy") {
    addHistoryEntry("Autorzy:\nMistral 5 Nano\nKenex", "output");
  } else if (command === "10") {
    addHistoryEntry(
      `Ustawione zmienne:\nKolor tła: ${backgroundColor}\nKolor pędzla: ${brushColor}\nKolor pisaka: ${penColor}\nGrubość pisaka: ${penWidth} px`,
      "output",
    );
  } else if (command === "11" || command === "12" || command === "13") {
    const colorCommand = colorCommands[command];
    pendingColorCommand = command;
    addHistoryEntry(
      `Podaj nowy kolor ${colorCommand.label} w formacie hex np. #1510c7.`,
      "output",
    );
    setInputMode("parameter");
    inputLabel.textContent = colorCommand.inputLabel;
  } else if (command === "14") {
    isAwaitingPenWidth = true;
    addHistoryEntry(
      'Podaj nową grubość pisaka w pikselach np. 2 lub 1,5 (można też użyć kropki).',
      "output",
    );
    setInputMode("parameter");
    inputLabel.textContent = "Podaj nową grubość pisaka (px)";
  } else if (command === "21" || command === "220" || command === "221" || command === "230" || command === "231" || command === "240" || command === "241") {
    const shapeType = command === "220" || command === "221"
      ? "rectangle"
      : command === "230" || command === "231"
        ? "ellipse"
        : command === "240" || command === "241"
          ? "triangle"
          : "line";
    const coordinatePrompts = shapeType === "rectangle"
      ? rectangleCoordinatePrompts
      : shapeType === "ellipse"
        ? ellipseCoordinatePrompts
        : shapeType === "triangle"
          ? triangleCoordinatePrompts
          : lineCoordinatePrompts;

    pendingDrawingCommand = {
      type: shapeType,
      fill: command === "221" || command === "231" || command === "241",
      coordinates: [],
      promptIndex: 0,
    };
    addHistoryEntry(
      `${coordinatePrompts[0]}.`,
      "output",
    );
    setInputMode("parameter");
    inputLabel.textContent = coordinatePrompts[0];
  } else {
    addHistoryEntry('Nieznana komenda. Wpisz "pomoc".', "output");
  }

  input.value = "";
  input.focus();
});

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.lineWidth = penWidth;
}

history.addEventListener("scroll", updateScrollbar);

const historyObserver = new ResizeObserver(updateScrollbar);
historyObserver.observe(history);
window.addEventListener("resize", updateScrollbar);

scrollbarThumb.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;

  const trackHeight = scrollbar.clientHeight;
  const thumbHeight = scrollbarThumb.offsetHeight;
  const maxThumbOffset = trackHeight - thumbHeight;
  const maxScrollTop = history.scrollHeight - history.clientHeight;

  if (maxThumbOffset <= 0 || maxScrollTop <= 0) return;

  event.preventDefault();
  scrollDrag = {
    pointerId: event.pointerId,
    startY: event.clientY,
    startScrollTop: history.scrollTop,
    maxThumbOffset,
    maxScrollTop,
  };
  scrollbarThumb.setPointerCapture(event.pointerId);
});

scrollbarThumb.addEventListener("pointermove", (event) => {
  if (!scrollDrag || event.pointerId !== scrollDrag.pointerId) return;

  const distance = event.clientY - scrollDrag.startY;
  history.scrollTop = scrollDrag.startScrollTop +
    (distance / scrollDrag.maxThumbOffset) * scrollDrag.maxScrollTop;
  updateScrollbar();
});

function endScrollbarDrag(event) {
  if (!scrollDrag || event.pointerId !== scrollDrag.pointerId) return;

  scrollDrag = null;
  if (scrollbarThumb.hasPointerCapture(event.pointerId)) {
    scrollbarThumb.releasePointerCapture(event.pointerId);
  }
}

scrollbarThumb.addEventListener("pointerup", endScrollbarDrag);
scrollbarThumb.addEventListener("pointercancel", endScrollbarDrag);
scrollbarThumb.addEventListener("lostpointercapture", () => {
  scrollDrag = null;
});

const welcomeEntry = document.createElement("p");
welcomeEntry.className = "history-entry history-output";
welcomeEntry.innerHTML = `Witaj w Kenexer Vibe!

Aplikacja dzieli się na dwie kolumny. Z lewej strony wpisujesz polecenia, zaś z prawej strony znajduje się płótno, na którym będziesz rozwijać swoje dzieło.

Interakcja z aplikacją dzieli się na <span class="welcome-commands">komendy</span> oraz <span class="welcome-parameters">parametry</span>. Najpierw wpisujesz <span class="welcome-commands">komendę</span> (np. "21" lub "pomoc"), a aplikacja może poprosić o podanie <span class="welcome-parameters">parametrów</span> do tej <span class="welcome-commands">komendy</span> (np. współrzędnych, koloru hex czy grubości pisaka).

Położenie rysowanych obiektów określasz za pomocą współrzędnych X i Y, gdzie punkt (0,0) znajduje się w lewym-górnym rogu płótna.

Wpisz "<span class="welcome-help">pomoc</span>" i naciśnij Enter, aby wyświetlić listę dostępnych komend.

Jeśli na etapie wpisywania parametrów rozmyślisz się z wykonywania komendy, wpisz "<span class="welcome-anuluj">anuluj</span>", żeby się wycofać.

Miłej zabawy!`;
history.append(welcomeEntry);
history.scrollTop = history.scrollHeight;
updateScrollbar();

setInputMode("command");

canvasPanel.style.backgroundColor = backgroundColor;
updateScrollbar();

const canvasObserver = new ResizeObserver(resizeCanvas);
canvasObserver.observe(canvas);
resizeCanvas();
