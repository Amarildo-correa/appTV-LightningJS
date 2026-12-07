#!/usr/bin/env bash
# Instala o APK de debug no emulador/TV conectado e abre o app.
# Uso: android/tools/abrir.sh              abre o preview do PC (http://10.0.2.2:4174/)
#      android/tools/abrir.sh "<url>"      abre outra URL (só no build de debug)
#      android/tools/abrir.sh servidor     abre o URL_APP (GitHub Pages), como o release
set -euo pipefail
cd "$(dirname "$0")/.."

APK="app/build/outputs/apk/debug/app-debug.apk"
[ -f "$APK" ] || { echo "Falta $APK: rode 'npm run android:build'."; exit 1; }

adb install -r "$APK"
adb shell am force-stop br.com.readontv.tv
case "${1:-}" in
  servidor) adb shell am start -n br.com.readontv.tv/.MainActivity ;;
  *) adb shell am start -n br.com.readontv.tv/.MainActivity -d "'${1:-http://10.0.2.2:4174/}'" ;;  # aspas simples: o shell do Android cortaria a URL no &
esac
