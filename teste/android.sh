# Liga um Android de verdade (emulador), instala a versão de teste e fotografa as telas
set -x
sudo chmod 666 /dev/kvm || true
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator
IMG="system-images;android-34;google_apis;x86_64"; nproc; free -g | head -2; ls -la /dev/kvm
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME
yes | sdkmanager --install "$IMG" emulator platform-tools > /dev/null
echo no | avdmanager create avd -n t -k "$IMG" -d pixel_6 --force
(emulator -avd t -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -no-snapshot -memory 3072 > saida/emulador.txt 2>&1 &)
timeout 240 adb wait-for-device || exit 1
for i in $(seq 90); do [ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ] && break; sleep 3; done
adb shell settings put global window_animation_scale 0; adb shell settings put secure immersive_mode_confirmations confirmed
adb shell dumpsys package com.google.android.webview | grep versionName | head -1
adb install -r teste.apk
if [ -f teste/assinado.apk ]; then $(ls -d $ANDROID_HOME/build-tools/* | tail -1)/apksigner verify --verbose --print-certs --min-sdk-version 26 teste/assinado.apk; adb install -r teste/assinado.apk; adb shell pm list packages | grep campbell; fi
python3 -m pip install -q websocket-client
python3 teste/roteiro.py
adb logcat -d -s AndroidRuntime:E chromium:E chromium:I | grep -v "deprecated" | tail -60 > saida/registro.txt
