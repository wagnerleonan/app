#!/bin/bash

# Script para build do APK Android - Shemuel Webview
# Este script automatiza o processo de build da aplicação

set -e  # Parar em caso de erro

echo "🚀 Iniciando build do Shemuel Webview APK..."
echo ""

# Cores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar se está no diretório correto
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Erro: Execute este script no diretório /app/frontend${NC}"
    exit 1
fi

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js não encontrado. Instale Node.js primeiro.${NC}"
    exit 1
fi

echo -e "${BLUE}📦 Passo 1: Instalando dependências...${NC}"
yarn install

echo ""
echo -e "${BLUE}🔨 Passo 2: Building aplicação React...${NC}"
yarn build

echo ""
echo -e "${BLUE}🔄 Passo 3: Sincronizando com Capacitor...${NC}"
npx cap sync android

echo ""
echo -e "${BLUE}🏗️  Passo 4: Verificando ambiente Android...${NC}"

# Verificar Java
if ! command -v java &> /dev/null; then
    echo -e "${RED}❌ Java não encontrado.${NC}"
    echo "Instale Java 17 ou superior:"
    echo "  - Ubuntu/Debian: sudo apt install openjdk-17-jdk"
    echo "  - macOS: brew install openjdk@17"
    echo "  - Windows: Baixe de https://adoptium.net/"
    exit 1
fi

JAVA_VERSION=$(java -version 2>&1 | awk -F '"' '/version/ {print $2}' | cut -d'.' -f1)
if [ "$JAVA_VERSION" -lt 17 ]; then
    echo -e "${RED}❌ Java 17+ necessário. Versão atual: $JAVA_VERSION${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Java $JAVA_VERSION encontrado${NC}"

# Verificar Android SDK
if [ -z "$ANDROID_HOME" ] && [ ! -d "$HOME/Android/Sdk" ]; then
    echo ""
    echo -e "${RED}❌ Android SDK não encontrado.${NC}"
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
    echo "Opção 2 - Via Command Line Tools:"
    echo "  1. Baixe: https://developer.android.com/studio#command-tools"
    echo "  2. Extraia para $HOME/Android/Sdk"
    echo "  3. Execute: sdkmanager \"platform-tools\" \"platforms;android-33\""
    echo ""
    echo "Depois de instalar, execute novamente este script."
    echo ""
    echo -e "${BLUE}ℹ️  Alternativamente, use Android Studio para fazer o build:${NC}"
    echo "  npx cap open android"
    exit 1
fi

# Configurar ANDROID_HOME se não estiver definido
if [ -z "$ANDROID_HOME" ]; then
    export ANDROID_HOME="$HOME/Android/Sdk"
    echo "ANDROID_HOME configurado para: $ANDROID_HOME"
fi

echo ""
echo -e "${BLUE}🔨 Passo 5: Building APK...${NC}"
cd android

# Dar permissão de execução ao gradlew se necessário
if [ ! -x "./gradlew" ]; then
    chmod +x ./gradlew
fi

# Build do APK
./gradlew assembleDebug

echo ""
if [ -f "app/build/outputs/apk/debug/app-debug.apk" ]; then
    echo -e "${GREEN}✅ ✅ ✅ BUILD CONCLUÍDO COM SUCESSO! ✅ ✅ ✅${NC}"
    echo ""
    echo "📱 APK gerado em:"
    echo "   $(pwd)/app/build/outputs/apk/debug/app-debug.apk"
    echo ""
    echo "📋 Próximos passos:"
    echo "  1. Transfira o APK para seu dispositivo Android"
    echo "  2. Habilite 'Instalar de fontes desconhecidas' nas configurações"
    echo "  3. Abra o APK no dispositivo e instale"
    echo ""
    echo "💡 Ou instale via ADB:"
    echo "   adb install app/build/outputs/apk/debug/app-debug.apk"
else
    echo -e "${RED}❌ Erro: APK não foi gerado. Verifique os logs acima.${NC}"
    exit 1
fi
