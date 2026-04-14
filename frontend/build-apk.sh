#!/bin/bash

# Script para build do APK Android - Shemuel.AI PWA
# Este script automatiza o processo de build da aplicação PWA

set -e  # Parar em caso de erro

echo "Iniciando build do Shemuel.AI PWA..."
echo ""

# Cores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar se está no diretório correto
if [ ! -f "package.json" ]; then
    echo -e "${RED}Erro: Execute este script no diretório /app/frontend${NC}"
    exit 1
fi

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}Node.js não encontrado. Instale Node.js primeiro.${NC}"
    exit 1
fi

# Tipo de build: debug ou release
BUILD_TYPE="${1:-debug}"

echo -e "${BLUE}Tipo de build: ${BUILD_TYPE}${NC}"
echo ""

echo -e "${BLUE}Passo 1: Instalando dependências...${NC}"
yarn install

echo ""
echo -e "${BLUE}Passo 2: Building aplicação React (PWA)...${NC}"
yarn build

echo ""
echo -e "${BLUE}Passo 3: Sincronizando com Capacitor...${NC}"
npx cap sync android

echo ""
echo -e "${BLUE}Passo 4: Verificando ambiente Android...${NC}"

# Verificar Java
if ! command -v java &> /dev/null; then
    echo -e "${RED}Java não encontrado.${NC}"
    echo "Instale Java 17 ou superior:"
    echo "  - Ubuntu/Debian: sudo apt install openjdk-17-jdk"
    echo "  - macOS: brew install openjdk@17"
    echo "  - Windows: Baixe de https://adoptium.net/"
    exit 1
fi

JAVA_VERSION=$(java -version 2>&1 | awk -F '"' '/version/ {print $2}' | cut -d'.' -f1)
if [ "$JAVA_VERSION" -lt 17 ]; then
    echo -e "${RED}Java 17+ necessário. Versão atual: $JAVA_VERSION${NC}"
    exit 1
fi

echo -e "${GREEN}Java $JAVA_VERSION encontrado${NC}"

# Verificar Android SDK
if [ -z "$ANDROID_HOME" ] && [ ! -d "$HOME/Android/Sdk" ]; then
    echo ""
    echo -e "${RED}Android SDK não encontrado.${NC}"
    echo ""
    echo "Para instalar o Android SDK:"
    echo ""
    echo "Opção 1 - Via Android Studio (Recomendado):"
    echo "  1. Baixe Android Studio: https://developer.android.com/studio"
    echo "  2. Instale o Android Studio"
    echo "  3. Abra Android Studio e vá em Tools > SDK Manager"
    echo "  4. Instale Android SDK Platform 33+"
    echo "  5. Configure ANDROID_HOME:"
    echo "     export ANDROID_HOME=\$HOME/Android/Sdk"
    echo ""
    echo "Depois de instalar, execute novamente este script."
    echo ""
    echo -e "${BLUE}Alternativamente, use Android Studio para fazer o build:${NC}"
    echo "  npx cap open android"
    exit 1
fi

# Configurar ANDROID_HOME se não estiver definido
if [ -z "$ANDROID_HOME" ]; then
    export ANDROID_HOME="$HOME/Android/Sdk"
    echo "ANDROID_HOME configurado para: $ANDROID_HOME"
fi

echo ""
cd android

# Dar permissão de execução ao gradlew se necessário
if [ ! -x "./gradlew" ]; then
    chmod +x ./gradlew
fi

if [ "$BUILD_TYPE" = "release" ]; then
    echo -e "${BLUE}Passo 5: Building APK de Release (assinado)...${NC}"
    echo ""
    echo -e "${YELLOW}AVISO: Para release, você precisa de um keystore assinado.${NC}"
    echo "Configure as variáveis antes de continuar:"
    echo "  KEYSTORE_PATH, KEYSTORE_PASSWORD, KEY_ALIAS, KEY_PASSWORD"
    echo ""

    if [ -z "$KEYSTORE_PATH" ]; then
        echo -e "${RED}KEYSTORE_PATH não definido. Abortando release build.${NC}"
        echo ""
        echo "Para criar um keystore (apenas uma vez):"
        echo "  keytool -genkey -v -keystore shemuel.keystore -alias shemuel -keyalg RSA -keysize 2048 -validity 10000"
        echo ""
        echo "Depois execute:"
        echo "  KEYSTORE_PATH=/caminho/shemuel.keystore \\"
        echo "  KEYSTORE_PASSWORD=sua_senha \\"
        echo "  KEY_ALIAS=shemuel \\"
        echo "  KEY_PASSWORD=sua_senha \\"
        echo "  ./build-apk.sh release"
        exit 1
    fi

    ./gradlew assembleRelease \
        -Pandroid.injected.signing.store.file="$KEYSTORE_PATH" \
        -Pandroid.injected.signing.store.password="$KEYSTORE_PASSWORD" \
        -Pandroid.injected.signing.key.alias="$KEY_ALIAS" \
        -Pandroid.injected.signing.key.password="$KEY_PASSWORD"

    APK_PATH="app/build/outputs/apk/release/app-release.apk"
    AAB_PATH="app/build/outputs/bundle/release/app-release.aab"

    if [ -f "$APK_PATH" ]; then
        echo ""
        echo -e "${GREEN}BUILD RELEASE CONCLUIDO!${NC}"
        echo ""
        echo "APK de Release:"
        echo "  $(pwd)/$APK_PATH"
        echo ""
        echo "Para gerar o AAB (recomendado para Play Store):"
        echo "  ./gradlew bundleRelease"
    fi

else
    echo -e "${BLUE}Passo 5: Building APK de Debug...${NC}"
    ./gradlew assembleDebug

    APK_PATH="app/build/outputs/apk/debug/app-debug.apk"

    if [ -f "$APK_PATH" ]; then
        echo ""
        echo -e "${GREEN}BUILD DEBUG CONCLUIDO!${NC}"
        echo ""
        echo "APK gerado em:"
        echo "  $(pwd)/$APK_PATH"
        echo ""
        echo "Instalar via ADB:"
        echo "  adb install $APK_PATH"
        echo ""
        echo -e "${YELLOW}Para gerar o build de Release (Play Store):${NC}"
        echo "  ./build-apk.sh release"
    fi
fi

echo ""
echo -e "${BLUE}=== PROXIMOS PASSOS PARA PLAY STORE ===${NC}"
echo ""
echo "1. Gere o AAB (Android App Bundle) para Play Store:"
echo "   cd android && ./gradlew bundleRelease"
echo ""
echo "2. Configure o assetlinks.json com seu SHA-256:"
echo "   keytool -list -v -keystore seu.keystore -alias sua_alias"
echo "   Cole o SHA-256 em: public/.well-known/assetlinks.json"
echo "   Hospede em: https://shemuel.online/.well-known/assetlinks.json"
echo ""
echo "3. Verifique o PWA com Lighthouse:"
echo "   - Abra Chrome DevTools > Lighthouse > Generate Report"
echo "   - Score PWA deve ser 100"
echo ""
echo "4. Crie conta de desenvolvedor no Google Play Console:"
echo "   https://play.google.com/console"
echo ""
