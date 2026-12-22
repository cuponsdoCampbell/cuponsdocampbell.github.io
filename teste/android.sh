# Liga um Android de verdade (emulador), instala a versão de teste e fotografa as telas
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME
sudo chmod 666 /dev/kvm
API=${1:-35}
IMG="system-images;android-$API;google_apis;x86_64"
(yes | sdkmanager --install "$IMG" emulator platform-tools) > /dev/null 2>&1
echo no | avdmanager create avd -n t -k "$IMG" -d pixel_6 --force > /dev/null
python3 -m pip install -q websocket-client
P=io.github.cuponsdocampbell
for modo in lavapipe swangle_indirect guest swiftshader_indirect sem-3d; do
  echo "== modo $modo"
  g=$modo; [ $modo = sem-3d ] && g=swiftshader_indirect
  emulator -avd t -no-window -no-audio -no-boot-anim -gpu $g -no-snapshot -wipe-data -memory 4096 -cores 4 > saida/emulador-$modo.txt 2>&1 &
  E=$!
  timeout 150 adb wait-for-device || { kill -9 $E; tail -5 saida/emulador-$modo.txt; continue; }
  for i in $(seq 60); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; kill -0 $E 2>/dev/null || break; sleep 3; done
  kill -0 $E 2>/dev/null || { echo caiu ligando; continue; }
  echo "ligou"; sleep 12
  adb shell dumpsys package com.google.android.webview | grep versionName | head -1
  [ $modo = sem-3d ] && adb shell "echo '_ --disable-webgl' > /data/local/tmp/webview-command-line"
  adb install -r teste/assinado.apk; adb install -r teste.apk
  adb shell am start -W -n $P.teste/$P.Principal
  sleep 22
  if ! kill -0 $E 2>/dev/null; then echo "caiu com o aplicativo aberto"; tail -5 saida/emulador-$modo.txt; continue; fi
  python3 teste/roteiro.py
  adb shell svc wifi enable; adb shell svc data enable; adb shell am force-stop $P.teste; sleep 6
  $(ls -d $ANDROID_HOME/build-tools/* | tail -1)/apksigner verify --verbose --min-sdk-version 26 teste/assinado.apk | head -4
  adb shell am start -W -n $P/$P.Principal; sleep 20; adb exec-out screencap -p > saida/versao-final.png; adb shell pidof $P; adb shell dumpsys package $P | grep -m1 versionName
  adb logcat -d -s AndroidRuntime:E chromium:E chromium:I | grep -v deprecated | tail -60 > saida/registro.txt
  echo "terminou no modo $modo"; break
done
