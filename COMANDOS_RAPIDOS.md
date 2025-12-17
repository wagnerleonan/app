# ⚡ Comandos Rápidos - Build APK

## 🚀 Sequência Completa (Copy & Paste)

### Para Windows (PowerShell/CMD):
```powershell
# 1. Navegar para o projeto
cd C:\caminho\para\shemuel-webview\frontend

# 2. Instalar dependências
yarn install

# 3. Build React
yarn build

# 4. Sincronizar Capacitor
npx cap sync android

# 5. Abrir no Android Studio
npx cap open android

# 6. No Android Studio, menu:
#    Build → Build Bundle(s) / APK(s) → Build APK(s)

# 7. Ou via terminal (dentro de frontend/android):
cd android
gradlew.bat assembleDebug

# 8. Instalar no celular
adb install app\build\outputs\apk\debug\app-debug.apk
```

### Para macOS/Linux (Terminal):
```bash
# 1. Navegar para o projeto
cd ~/caminho/para/shemuel-webview/frontend

# 2. Instalar dependências
yarn install

# 3. Build React
yarn build

# 4. Sincronizar Capacitor
npx cap sync android

# 5. Abrir no Android Studio
npx cap open android

# 6. No Android Studio, menu:
#    Build → Build Bundle(s) / APK(s) → Build APK(s)

# 7. Ou via terminal (dentro de frontend/android):
cd android
chmod +x gradlew
./gradlew assembleDebug

# 8. Instalar no celular
adb install app/build/outputs/apk/debug/app-debug.apk
```

---

## 🔧 Comandos Úteis

### Verificar instalações:
```bash
# Java
java -version

# Node.js
node --version

# Yarn
yarn --version

# Android SDK
echo $ANDROID_HOME  # macOS/Linux
echo %ANDROID_HOME%  # Windows

# ADB
adb devices
```

---

### Limpar cache e rebuildar:
```bash
cd frontend/android

# Limpar
./gradlew clean  # macOS/Linux
gradlew.bat clean  # Windows

# Rebuildar
./gradlew assembleDebug  # macOS/Linux
gradlew.bat assembleDebug  # Windows
```

---

### Ver logs do celular:
```bash
# Conectar celular via USB primeiro

# Todos os logs
adb logcat

# Filtrar apenas Shemuel
adb logcat | grep -i shemuel

# Limpar logs
adb logcat -c
```

---

### Desinstalar app do celular:
```bash
# Via ADB
adb uninstall com.shemuel.webview

# Listar apps instalados
adb shell pm list packages | grep shemuel
```

---

### Transferir APK para celular:
```bash
# Via ADB push
adb push app/build/outputs/apk/debug/app-debug.apk /sdcard/Download/

# Instalar diretamente
adb install -r app/build/outputs/apk/debug/app-debug.apk
# -r = reinstalar se já existir
```

---

## 🔄 Fazer Mudanças e Rebuildar

### Fluxo completo:
```bash
# 1. Editar código React em src/
# 2. Rebuildar:

cd frontend

# Build React
yarn build

# Sync Capacitor
npx cap sync android

# Build APK
cd android
./gradlew assembleDebug  # macOS/Linux
gradlew.bat assembleDebug  # Windows

# Reinstalar
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

### Fluxo rápido (apenas React mudou):
```bash
cd frontend
yarn build && npx cap sync android
```

### Fluxo rápido (apenas Android mudou):
```bash
cd frontend/android
./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

---

## 📱 Comandos ADB Úteis

### Ver dispositivos conectados:
```bash
adb devices
```

### Reiniciar servidor ADB:
```bash
adb kill-server
adb start-server
```

### Tirar screenshot:
```bash
adb shell screencap -p /sdcard/screenshot.png
adb pull /sdcard/screenshot.png
```

### Ver informações do dispositivo:
```bash
adb shell getprop ro.build.version.release  # Versão Android
adb shell getprop ro.product.model  # Modelo
```

### Abrir app:
```bash
adb shell am start -n com.shemuel.webview/.MainActivity
```

### Fechar app:
```bash
adb shell am force-stop com.shemuel.webview
```

---

## 🎨 Personalização Rápida

### Mudar nome do app:
```bash
# Editar: frontend/capacitor.config.json
{
  "appName": "Seu Novo Nome"
}

# Rebuildar
yarn build
npx cap sync android
```

### Mudar URL do site:
```bash
# Editar: frontend/src/components/WebView.jsx
window.location.href = 'https://seu-site.com';

# Rebuildar
yarn build
npx cap sync android
```

### Mudar ícone:
```bash
# Substituir arquivos em:
frontend/android/app/src/main/res/mipmap-*/ic_launcher.png

# Ou usar ferramenta:
# https://icon.kitchen/
```

---

## 🏗️ Build de Produção (Release)

### Gerar APK assinado:
```bash
cd frontend/android

# Criar keystore (primeira vez)
keytool -genkey -v -keystore my-release-key.keystore \
  -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000

# Build release
./gradlew assembleRelease

# APK em:
# app/build/outputs/apk/release/app-release.apk
```

### Ou via Android Studio:
```
Build → Generate Signed Bundle / APK
→ APK → Next → Create new... → Preencher dados → Finish
```

---

## 📊 Verificar Build

### Ver tamanho do APK:
```bash
# macOS/Linux
ls -lh app/build/outputs/apk/debug/app-debug.apk

# Windows
dir app\build\outputs\apk\debug\app-debug.apk

# Analisar APK (Android Studio)
Build → Analyze APK... → Selecionar app-debug.apk
```

### Ver informações do APK:
```bash
# Versão
./gradlew printVersion

# Dependencies
./gradlew app:dependencies
```

---

## 🚨 Comandos de Emergência

### Gradle travado:
```bash
# Parar daemon
./gradlew --stop

# Limpar cache
rm -rf ~/.gradle/caches/  # macOS/Linux
del /s /q %USERPROFILE%\.gradle\caches\  # Windows
```

### Android Studio travado:
```bash
# Invalidar cache (no Android Studio)
File → Invalidate Caches → Invalidate and Restart

# Ou deletar manualmente
rm -rf ~/.AndroidStudio*/system/caches/  # macOS/Linux
```

### Celular não reconhecido:
```bash
# Windows: Instalar drivers USB do fabricante
# macOS/Linux: Verificar udev rules

adb kill-server
adb start-server
adb devices
```

---

## 📝 Aliases Úteis (Opcional)

Adicione ao `.bashrc` ou `.zshrc` (macOS/Linux):

```bash
# Build completo
alias build-apk='cd frontend && yarn build && npx cap sync android && cd android && ./gradlew assembleDebug'

# Instalar no celular
alias install-apk='adb install -r frontend/android/app/build/outputs/apk/debug/app-debug.apk'

# Build + Install
alias build-install='build-apk && install-apk'

# Abrir Android Studio
alias open-studio='cd frontend && npx cap open android'

# Limpar tudo
alias clean-all='cd frontend/android && ./gradlew clean && cd ../.. && rm -rf frontend/build frontend/node_modules'
```

PowerShell (Windows - profile.ps1):
```powershell
function Build-APK { 
    cd frontend; yarn build; npx cap sync android; cd android; .\gradlew.bat assembleDebug 
}

function Install-APK { 
    adb install -r frontend\android\app\build\outputs\apk\debug\app-debug.apk 
}

function Build-Install { 
    Build-APK; Install-APK 
}
```

---

## 🎯 Resumo - Do Zero ao APK

### Mínimo necessário (15 min):
```bash
# 1. Instalar dependências (uma vez)
cd frontend
yarn install

# 2. Build completo
yarn build
npx cap sync android

# 3. Build APK (via Android Studio ou terminal)
cd android
./gradlew assembleDebug

# 4. Instalar
adb install app/build/outputs/apk/debug/app-debug.apk
```

### Rebuilds futuros (2 min):
```bash
cd frontend
yarn build
npx cap sync android
cd android
./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

---

**💡 Dica:** Salve este arquivo na pasta do projeto para referência rápida!

**📌 Atalho:** `cat COMANDOS_RAPIDOS.md` para ver comandos a qualquer momento
