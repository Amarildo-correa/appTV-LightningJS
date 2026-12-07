#!/usr/bin/env bash
# Compila (sem Gradle) e instala o app WebView no emulador/dispositivo conectado.
# Uso: tools/emulador-webview/build.sh   (precisa de ANDROID_HOME, JDK e adb)
set -euo pipefail
cd "$(dirname "$0")"

SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$LOCALAPPDATA/Android/Sdk}}"
BT="$SDK/build-tools/$(ls "$SDK/build-tools" | sort -V | tail -1)"
AJ="$SDK/platforms/android-36/android.jar"
[ -f "$AJ" ] || { echo "Falta a plataforma android-36 em $SDK/platforms"; exit 1; }
ext() { [ -f "$BT/$1.exe" ] && echo "$BT/$1.exe" || { [ -f "$BT/$1.bat" ] && echo "$BT/$1.bat" || echo "$BT/$1"; }; }

rm -rf build/cls build/out && mkdir -p build/cls build/out
"$(ext aapt2)" link -o build/base.apk -I "$AJ" --manifest AndroidManifest.xml
javac -source 8 -target 8 -cp "$AJ" -d build/cls src/dev/teste/Main.java 2>&1 | grep -v '^warning\|^Note\|^[0-9]* warning' || true
"$(ext d8)" --lib "$AJ" --output build/out build/cls/dev/teste/*.class
cp build/base.apk build/app.apk
(cd build/out && jar uf ../app.apk classes.dex)
[ -f build/debug.jks ] || keytool -genkeypair -keystore build/debug.jks -storepass android -keypass android \
  -alias debug -dname "CN=debug" -keyalg RSA -validity 3650 >/dev/null 2>&1
"$(ext apksigner)" sign --ks build/debug.jks --ks-pass pass:android --out build/teste.apk build/app.apk
adb install -r build/teste.apk
echo "Pronto. Abra com: tools/emulador-webview/abrir.sh [url]"
