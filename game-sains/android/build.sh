#!/usr/bin/env bash
# Membuat APK tanpa Android Studio.
#   build.sh                                       -> dist/lab-cicak.apk
#   build.sh game-petualangan petualangan-cicak     -> dist/petualangan-cicak.apk
# Butuh (Ubuntu): apt install default-jdk aapt apksigner zipalign dalvik-exchange libandroid-23-java, serta Node.js dan Playwright.
# Kunci tanda tangan: KEYSTORE (berkas) dan KEYSTORE_PASS. Pakai kunci yang sama untuk setiap pembaruan.
set -euo pipefail
: "${KEYSTORE:?isi KEYSTORE dengan lokasi berkas kunci}" "${KEYSTORE_PASS:?isi KEYSTORE_PASS}"
export KEYSTORE_PASS
A="$(cd "$(dirname "$0")" && pwd)"; AKAR="$A/../.."; OUT="$AKAR/dist"; G="$AKAR/${1:-game-sains}"; APK="$OUT/${2:-lab-cicak}.apk"; W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
mkdir -p "$OUT" "$W/gen" "$W/kelas"
node "$A/siapkan.cjs" "$W" "$G"
cp -r "$G/android/res/." "$W/res/"
aapt package -f -m -J "$W/gen" -M "$G/android/AndroidManifest.xml" -S "$W/res" -A "$W/assets" -I "$JAR" -F "$W/a.apk"
javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -d "$W/kelas" $(cd "$G" && find "$PWD/android/src" "$W/gen" -name "*.java")
dalvik-exchange --dex --min-sdk-version=24 --output="$W/classes.dex" "$W/kelas"
(cd "$W" && aapt add a.apk classes.dex >/dev/null)
zipalign -f 4 "$W/a.apk" "$W/b.apk"
apksigner sign --ks "$KEYSTORE" --ks-pass env:KEYSTORE_PASS --out "$APK" "$W/b.apk"
apksigner verify --min-sdk-version 24 "$APK"
echo "Jadi: $APK"
