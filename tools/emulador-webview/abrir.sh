#!/usr/bin/env bash
# Abre o app no emulador. Padrão: http://10.0.2.2:4174/ (o preview do PC, ver README).
URL="${1:-http://10.0.2.2:4174/}"
adb shell am force-stop dev.teste
adb shell am start -n dev.teste/.Main -d "$URL"
