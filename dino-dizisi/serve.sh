#!/bin/bash
# Yerel sunucu: tarayıcıda http://localhost:8080 adresini açın (ES modülleri için dosya:// yerine sunucu gerekir).
cd "$(dirname "$0")" && echo "→ http://localhost:${1:-8080}" && exec python3 -m http.server "${1:-8080}"
