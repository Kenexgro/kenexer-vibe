#!/usr/bin/env bash
set -euo pipefail

BASE_URL="https://raw.githubusercontent.com/Kenexgro/kenexer-vibe/main"
FILES=("index.html" "styles.css" "script.js" "README.md" "LICENSE")
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if command -v curl >/dev/null 2>&1; then
  download() { curl -fsSL "$1" -o "$2"; }
elif command -v wget >/dev/null 2>&1; then
  download() { wget -q "$1" -O "$2"; }
else
  echo "Błąd: brakuje curl lub wget." >&2
  exit 1
fi

echo "Kenexer Vibe - pobieranie wersji offline"
echo "Folder docelowy: $SCRIPT_DIR"
echo ""

failed=0
for file in "${FILES[@]}"; do
  local_path="$SCRIPT_DIR/$file"
  tmp="$(mktemp)"
  if ! download "$BASE_URL/$file" "$tmp"; then
    echo "[ERROR] $file - nie udało się pobrać" >&2
    rm -f "$tmp"
    failed=1
    continue
  fi

  if [ -f "$local_path" ] && cmp -s "$tmp" "$local_path"; then
    echo "[ok] $file - bez zmian"
    rm -f "$tmp"
  else
    mv "$tmp" "$local_path"
    chmod 644 "$local_path"
    echo "[updated] $file - pobrano lub zaktualizowano"
  fi
done

echo ""
if [ "$failed" -ne 0 ]; then
  echo "Wystąpiły błędy. Sprawdź połączenie z internetem i spróbuj ponownie." >&2
  exit 1
fi
echo "Gotowe! Otwórz plik index.html w przeglądarce, aby uruchomić Kenexer Vibe offline."
