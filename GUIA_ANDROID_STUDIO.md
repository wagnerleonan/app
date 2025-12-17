# 📱 Guia Completo: Build APK com Android Studio

## ⏱️ Tempo Estimado: 15 minutos

---

## 📋 PASSO 1: Baixar o Projeto (2 minutos)

### Opção A: Copiar arquivos desta sessão
```bash
# Se você tem acesso aos arquivos, copie a pasta /app para sua máquina
cp -r /app ~/shemuel-webview-project
```

### Opção B: Clonar do Git (se você subiu para GitHub)
```bash
git clone https://github.com/seu-usuario/shemuel-webview.git
cd shemuel-webview
```

### Opção C: Download manual
1. Baixe todos os arquivos de `/app`
2. Salve em uma pasta local (ex: `C:\Projects\shemuel-webview` ou `~/shemuel-webview`)

---

## 📥 PASSO 2: Instalar Android Studio (5 minutos se já não tiver)

### Windows:
1. Acesse: https://developer.android.com/studio
2. Clique em "Download Android Studio"
3. Execute o instalador `.exe`
4. Durante instalação:
   - ✅ Marque "Android SDK"
   - ✅ Marque "Android SDK Platform"
   - ✅ Marque "Android Virtual Device"
5. Aguarde instalação (~2-3 GB)

### macOS:
1. Acesse: https://developer.android.com/studio
2. Baixe o `.dmg`
3. Arraste "Android Studio" para "Applications"
4. Abra Android Studio
5. Siga o wizard de configuração

### Linux:
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y android-studio

# Ou download manual:
wget https://redirector.gvt1.com/edgedl/android/studio/ide-zips/2023.1.1.28/android-studio-2023.1.1.28-linux.tar.gz
tar -xzf android-studio-*.tar.gz
cd android-studio/bin
./studio.sh
```

---

## ⚙️ PASSO 3: Configurar Android Studio (Primeira Vez - 3 minutos)

### 3.1. Primeira Inicialização:
1. Abra Android Studio
2. Na tela de boas-vindas, clique em "More Actions" → "SDK Manager"

### 3.2. Instalar Android SDK:
Na janela "SDK Manager":

**Aba "SDK Platforms":**
- ✅ Marque: Android 13.0 (Tiramisu) - API Level 33
- ✅ Marque: Android 12.0 (S) - API Level 31
- Clique em "Apply" → "OK"

**Aba "SDK Tools":**
- ✅ Android SDK Build-Tools
- ✅ Android SDK Command-line Tools
- ✅ Android SDK Platform-Tools
- ✅ Android Emulator (opcional, para testar sem celular)
- Clique em "Apply" → "OK"

Aguarde download (~1-2 GB)

### 3.3. Verificar Java:
Android Studio já vem com Java integrado, então você não precisa instalar separadamente!

---

## 🚀 PASSO 4: Abrir o Projeto (1 minuto)

### Método 1: Via Capacitor (Recomendado)
```bash
# Abra terminal/prompt na pasta do projeto
cd caminho/para/shemuel-webview/frontend

# Certifique-se que Node.js está instalado
node --version  # Deve mostrar v18 ou superior

# Se não tiver Node.js:
# Windows: https://nodejs.org/
# macOS: brew install node
# Linux: sudo apt install nodejs npm

# Instalar dependências (se necessário)
npm install -g yarn
yarn install

# Abrir no Android Studio
npx cap open android
```

### Método 2: Manual
1. Abra Android Studio
2. Clique em "Open"
3. Navegue até: `shemuel-webview/frontend/android`
4. Clique em "OK"

---

## 🔨 PASSO 5: Sincronizar Gradle (2 minutos - Automático)

Quando o projeto abrir:

1. **Sync automático:**
   - Android Studio automaticamente inicia "Gradle Sync"
   - Veja o progresso na barra inferior
   - Aguarde mensagem: "Gradle sync finished"

2. **Se der erro:**
   ```
   File → Sync Project with Gradle Files
   ```

3. **Se pedir para atualizar Gradle:**
   - Clique em "Update"
   - Aguarde download

**Possíveis alertas (ignore se aparecer):**
- ⚠️ "AGP version too old" → Clique "Update"
- ⚠️ "Plugin version mismatch" → Clique "Fix"

---

## 📦 PASSO 6: Build do APK (2 minutos)

### Opção A: Via Menu (Visual)

1. **Menu Build:**
   ```
   Build → Build Bundle(s) / APK(s) → Build APK(s)
   ```

2. **Aguarde Build:**
   - Veja progresso na barra inferior
   - Mensagem: "Running Gradle task 'assembleDebug'"
   - Pode levar 1-3 minutos na primeira vez

3. **APK Pronto!**
   - Notificação no canto inferior direito
   - Clique em "locate" para abrir pasta
   - **Localização:**
     ```
     frontend/android/app/build/outputs/apk/debug/app-debug.apk
     ```

### Opção B: Via Terminal (Dentro do Android Studio)

1. Abra terminal: `View → Tool Windows → Terminal`

2. Execute:
   ```bash
   cd android  # se não estiver na pasta android
   
   # Windows
   gradlew.bat assembleDebug
   
   # macOS/Linux
   ./gradlew assembleDebug
   ```

3. APK em: `app/build/outputs/apk/debug/app-debug.apk`

---

## 📱 PASSO 7: Instalar no Celular (3 minutos)

### Método 1: Via USB (Recomendado)

#### 7.1. Preparar Celular:
**Android:**
1. Configurações → Sobre o telefone
2. Toque 7 vezes em "Número da versão"
3. Mensagem: "Você é um desenvolvedor!"
4. Voltar → Sistema → Opções do desenvolvedor
5. ✅ Ativar "Depuração USB"

#### 7.2. Conectar:
1. Conecte celular no computador via USB
2. No celular, autorize "Depuração USB"
3. No Android Studio, seu dispositivo aparecerá no topo

#### 7.3. Instalar:
```bash
# No terminal do Android Studio
adb install app/build/outputs/apk/debug/app-debug.apk
```

Ou simplesmente clique no botão ▶️ (Run) no Android Studio!

### Método 2: Via Arquivo (Transferência Manual)

1. **Transferir APK:**
   - Conecte celular no PC
   - Copie `app-debug.apk` para Downloads do celular
   - Ou envie por email/WhatsApp para você mesmo

2. **No Celular:**
   - Configurações → Segurança → "Instalar apps desconhecidos"
   - Ative para o gerenciador de arquivos ou navegador
   - Abra o arquivo `app-debug.apk`
   - Toque em "Instalar"
   - Aguarde instalação
   - Toque em "Abrir"

---

## ✅ PASSO 8: Testar o App

1. **Abrir App:**
   - Procure "Shemuel Webview" na gaveta de apps
   - Toque para abrir

2. **Verificar:**
   - ✅ Tela de loading preta deve aparecer
   - ✅ Site https://shemuel.online deve carregar
   - ✅ Sem erro 419
   - ✅ Navegação funcionando
   - ✅ Login funcionando

3. **Se funcionar:** 🎉 **SUCESSO!**

---

## 🐛 Troubleshooting

### Problema: Gradle Sync Failed

**Solução 1:**
```bash
# Limpar cache
File → Invalidate Caches → Invalidate and Restart
```

**Solução 2:**
```bash
# No terminal
cd frontend/android
./gradlew clean
./gradlew build
```

---

### Problema: SDK not found

**Solução:**
1. File → Project Structure
2. SDK Location → Android SDK Location
3. Defina para: `C:\Users\VOCÊ\AppData\Local\Android\Sdk` (Windows)
   ou `~/Library/Android/sdk` (macOS)
   ou `~/Android/Sdk` (Linux)
4. Apply → OK

---

### Problema: Build Failed

**Ver detalhes do erro:**
```bash
./gradlew assembleDebug --stacktrace
```

**Erro comum 1: "Execution failed for task ':app:mergeDebugResources'"**
```bash
# Limpar e rebuildar
./gradlew clean
./gradlew assembleDebug
```

**Erro comum 2: "AAPT out of memory"**
```
# Aumentar memória do Gradle
# Edite: gradle.properties
org.gradle.jvmargs=-Xmx4096m
```

---

### Problema: App não instala no celular

**Solução 1 - Desinstalar versão antiga:**
```bash
adb uninstall com.shemuel.webview
adb install app/build/outputs/apk/debug/app-debug.apk
```

**Solução 2 - Verificar espaço:**
- Celular precisa ter pelo menos 50MB livres

**Solução 3 - Verificar permissões:**
- Habilite "Fontes Desconhecidas" nas configurações

---

### Problema: App abre mas fica em tela preta

**Verificar logs:**
```bash
# Conecte celular via USB
adb logcat | grep -i shemuel
```

**Possível causa:**
- Celular sem internet
- Site fora do ar

---

## 📊 Checklist Completo

- [ ] Android Studio instalado
- [ ] SDK Android instalado (API 33)
- [ ] Projeto copiado para máquina local
- [ ] Projeto aberto no Android Studio
- [ ] Gradle sincronizado com sucesso
- [ ] APK compilado (app-debug.apk)
- [ ] APK instalado no celular
- [ ] App abre e funciona
- [ ] Site carrega sem erro 419

---

## 🎬 Resumo Visual

```
1. [Download] Android Studio + SDK
         ↓
2. [Abrir] Projeto no Android Studio
         ↓
3. [Aguardar] Gradle Sync (automático)
         ↓
4. [Build] Menu → Build APK
         ↓
5. [Instalar] Copiar APK ou usar ADB
         ↓
6. [Testar] Abrir app no celular
         ↓
7. [🎉] SUCESSO!
```

---

## 💡 Dicas Extras

### Acelerar builds futuros:
```properties
# Edite: frontend/android/gradle.properties
org.gradle.daemon=true
org.gradle.parallel=true
org.gradle.caching=true
```

### Gerar APK assinado (Release):
1. Build → Generate Signed Bundle / APK
2. Selecione APK → Next
3. Create new keystore (primeira vez)
4. Preencha informações
5. Release → Finish

---

## 📞 Precisa de Ajuda?

### Recursos:
- **Documentação oficial:** https://developer.android.com/studio/build
- **Capacitor Docs:** https://capacitorjs.com/docs/android
- **Stack Overflow:** https://stackoverflow.com/questions/tagged/android-studio

### Arquivos de Referência:
- `/app/IMPORTANTE_BUILD_APK.md`
- `/app/ANDROID_BUILD_INSTRUCTIONS.md`
- `/app/SOLUCAO_ERRO_419.md`

---

## 🎯 Próximos Passos Após Build Bem-Sucedido

1. ✅ **Testar completamente:** Login, navegação, etc.
2. 📱 **Compartilhar:** Envie o APK para testers
3. 🎨 **Personalizar:** Mude ícones, nome, etc.
4. 🏪 **Publicar:** Siga `/app/PLAY_STORE_GUIDE.md`

---

**🚀 Boa sorte com o build! Você está quase lá!**

**Tempo total:** ~15 minutos (primeira vez) | ~2 minutos (próximas vezes)
