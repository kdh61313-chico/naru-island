#!/bin/bash
# 안드로이드 APK 만들기 (Gradle 없이). 필요한 것: JDK 17 이상, Android SDK의 build-tools와 platform
# BT=<build-tools 폴더> JAR=<android.jar> KEY=<서명 열쇠.jks> KEYPASS=<비밀번호> bash apps/android/build.sh
set -euo pipefail
cd "$(dirname "$0")"; ROOT=$(cd ../.. && pwd); W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
V=$(grep -o 'versionName="[^"]*"' AndroidManifest.xml | cut -d'"' -f2); mkdir -p "$W"/{assets/www,classes,dex} "$ROOT/dist"
for f in index.html manifest.webmanifest css font icons js lib; do cp -r "$ROOT/$f" "$W/assets/www/"; done
sed -i "s#<script src=\"js/config.js\">#<script>window.NARU_APP = 'android';</script>\n&#" "$W/assets/www/index.html"
"$BT/aapt2" compile --dir res -o "$W/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml -A "$W/assets" -0 woff2 -o "$W/a.apk" "$W/res.zip"
javac -nowarn --release 11 -cp "$JAR" -d "$W/classes" $(find src -name '*.java')
"$BT/d8" --release --lib "$JAR" --min-api 26 --output "$W/dex" $(find "$W/classes" -name '*.class')
(cd "$W/dex" && zip -q ../a.apk classes.dex)
"$BT/zipalign" -f 4 "$W/a.apk" "$W/b.apk"
"$BT/apksigner" sign --ks "$KEY" --ks-pass env:KEYPASS --out "$ROOT/dist/NaruIsland-$V.apk" "$W/b.apk"
rm -f "$ROOT/dist/NaruIsland-$V.apk.idsig"; ls -l "$ROOT/dist/NaruIsland-$V.apk"
