set -x
xcodebuild -version; xcrun simctl list runtimes; xcrun simctl list devices available | grep -E "iPhone|iOS"
git clone -q --depth 1 https://github.com/quoid/userscripts /tmp/us && cd /tmp/us && git log -1 --format='%h %ad'
npm ci --no-audit --no-fund 2>&1 | tail -3; npm run build:ios-safari-16.4 2>&1 | tail -8
D=$(xcrun simctl list devices available | grep -E "iPhone 1[5-7]( Pro)? \(" | tail -1 | grep -oE "[0-9A-F-]{36}"); echo "aparelho $D"
xcodebuild -project xcode/Userscripts.xcodeproj -scheme iOS -configuration Debug -sdk iphonesimulator -destination "id=$D" -derivedDataPath /tmp/dd CODE_SIGN_IDENTITY="-" CODE_SIGNING_REQUIRED=NO DEVELOPMENT_TEAM="" PROVISIONING_PROFILE_SPECIFIER="" build 2>&1 | grep -E "error|BUILD|warning: .*sign" | tail -20
APP=$(find /tmp/dd/Build/Products -maxdepth 2 -name "*.app" | head -1); echo "$APP"; ls "$APP" "$APP"/PlugIns/*.appex | head -60
xcrun simctl boot $D; xcrun simctl bootstatus $D -b | tail -1
xcrun simctl spawn $D defaults write -g AppleLanguages -array pt-BR; xcrun simctl spawn $D defaults write -g AppleLocale pt_BR; xcrun simctl shutdown $D; xcrun simctl boot $D; xcrun simctl bootstatus $D -b | tail -1
xcrun simctl install $D "$APP"
/usr/libexec/PlistBuddy -c "Print CFBundleIdentifier" "$APP/Info.plist" | tee /tmp/prints/id.txt
cd $GITHUB_WORKSPACE; which xcodegen || brew install -q xcodegen; xcodegen generate
xcodebuild test -project Prova.xcodeproj -scheme Prova -destination "id=$D" -derivedDataPath /tmp/dp 2>&1 | grep -vE "^\s*$|builtin|/usr/bin|cd /|export " | tail -60
cat /tmp/prints/diario.txt
