# 📱 Instruções para Gerar o APK Android - Shemuel Webview

## ✅ O que já foi feito

1. ✅ Aplicação React com webview criada
2. ✅ Capacitor instalado e configurado
3. ✅ Projeto Android gerado em `/app/frontend/android`
4. ✅ Build da aplicação React concluído
5. ✅ Sincronização com Capacitor completa

## 📋 O que você precisa fazer

### Opção 1: Build Local (Recomendado)

#### Pré-requisitos
- Android Studio instalado
- JDK 17 ou superior
- Android SDK instalado

#### Passos:

1. **Abrir o projeto no Android Studio:**
   ```bash
   cd /app/frontend
   npx cap open android
   ```

2. **No Android Studio:**
   - Aguarde o Gradle sincronizar
   - Vá em `Build` → `Build Bundle(s) / APK(s)` → `Build APK(s)`
   - Aguarde o build finalizar
   - O APK estará em: `android/app/build/outputs/apk/debug/app-debug.apk`

3. **Ou via linha de comando:**
   ```bash
   cd /app/frontend/android
   ./gradlew assembleDebug
   ```
   - APK gerado em: `android/app/build/outputs/apk/debug/app-debug.apk`

### Opção 2: Build via GitHub Actions (Automatizado)

Crie um arquivo `.github/workflows/android-build.yml`:

```yaml
name: Android Build

on:
  push:
    branches: [ main ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '20'
    
    - name: Setup JDK 17
      uses: actions/setup-java@v3
      with:
        distribution: 'temurin'
        java-version: '17'
    
    - name: Setup Android SDK
      uses: android-actions/setup-android@v2
    
    - name: Install dependencies
      run: |
        cd frontend
        yarn install
    
    - name: Build React app
      run: |
        cd frontend
        yarn build
    
    - name: Sync Capacitor
      run: |
        cd frontend
        npx cap sync android
    
    - name: Build APK
      run: |
        cd frontend/android
        chmod +x gradlew
        ./gradlew assembleDebug
    
    - name: Upload APK
      uses: actions/upload-artifact@v3
      with:
        name: app-debug
        path: frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

## 📦 Estrutura do Projeto

```
/app/frontend/
├── android/                    # Projeto Android nativo
│   ├── app/
│   │   └── build/outputs/apk/ # APKs gerados aqui
│   └── gradle/
├── build/                      # Build do React
├── src/                        # Código fonte React
├── capacitor.config.json       # Configuração do Capacitor
└── package.json
```

## ⚙️ Configurações Aplicadas

### capacitor.config.json
```json
{
  "appId": "com.shemuel.webview",
  "appName": "Shemuel Webview",
  "webDir": "build",
  "android": {
    "allowMixedContent": true
  },
  "server": {
    "cleartext": true
  }
}
```

### AndroidManifest.xml
- ✅ Permissão de INTERNET adicionada
- ✅ `usesCleartextTraffic` habilitado para permitir acesso HTTPS

## 🔧 Comandos Úteis

### Rebuildar a aplicação:
```bash
cd /app/frontend
yarn build
npx cap sync android
```

### Abrir no Android Studio:
```bash
cd /app/frontend
npx cap open android
```

### Instalar APK no dispositivo (via ADB):
```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

### Gerar APK de Release (Assinado):
```bash
cd /app/frontend/android
./gradlew assembleRelease
```
*Nota: Requer configuração de keystore para assinatura*

## 📱 Testando o APK

1. Após gerar o APK, transfira para seu dispositivo Android
2. Habilite "Fontes Desconhecidas" nas configurações do Android
3. Abra o arquivo APK no dispositivo
4. Instale o aplicativo
5. O app "Shemuel Webview" aparecerá na lista de aplicativos

## 🚀 Release na Play Store

Para publicar na Google Play Store:

1. Gere uma keystore:
```bash
keytool -genkey -v -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

2. Configure o arquivo `android/app/build.gradle`:
```gradle
android {
    ...
    signingConfigs {
        release {
            storeFile file('my-release-key.keystore')
            storePassword 'senha'
            keyAlias 'my-key-alias'
            keyPassword 'senha'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            ...
        }
    }
}
```

3. Gere o APK/AAB de release:
```bash
./gradlew bundleRelease  # Para AAB (Google Play)
./gradlew assembleRelease # Para APK
```

## 🔍 Troubleshooting

### Erro: SDK not found
- Instale o Android SDK via Android Studio
- Configure ANDROID_HOME: `export ANDROID_HOME=$HOME/Android/Sdk`

### Erro: Java version
- Use Java 17: `export JAVA_HOME=/path/to/jdk-17`

### Webview não carrega o site
- Verifique se o dispositivo tem internet
- Confirme que as permissões no AndroidManifest.xml estão corretas

## 📧 Suporte

Se precisar de ajuda adicional, consulte:
- [Documentação do Capacitor](https://capacitorjs.com/docs)
- [Guia Android Build](https://capacitorjs.com/docs/android)

---

**Status do Projeto:** ✅ Pronto para build
**Última atualização:** Dezembro 2025
