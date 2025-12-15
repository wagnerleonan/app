# 📱 Guia: Publicar na Google Play Store

## 🎯 Visão Geral

Este guia mostra como publicar seu app "Shemuel Webview" na Google Play Store.

---

## 📋 Pré-requisitos

1. ✅ Conta Google Play Console ($25 taxa única)
2. ✅ Aplicação funcionando (já temos!)
3. ✅ Keystore para assinar o app (vamos criar)
4. ✅ Ícone e screenshots do app
5. ✅ Descrição e informações do app

---

## 🔐 Passo 1: Criar Keystore de Assinatura

O keystore é usado para assinar digitalmente seu APK/AAB.

```bash
cd /app/frontend/android/app

# Criar keystore
keytool -genkey -v -keystore shemuel-release-key.keystore \
  -alias shemuel-key \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000

# Será solicitado:
# - Senha do keystore (GUARDE BEM!)
# - Nome, organização, localidade, etc.
# - Senha da chave (pode ser a mesma do keystore)
```

⚠️ **IMPORTANTE:** 
- Guarde o arquivo `.keystore` em local seguro
- Anote todas as senhas
- Se perder, não conseguirá atualizar o app!

---

## ⚙️ Passo 2: Configurar Build de Release

### 2.1. Criar arquivo de propriedades

Crie `/app/frontend/android/keystore.properties`:

```properties
storePassword=SUA_SENHA_STORE
keyPassword=SUA_SENHA_KEY
keyAlias=shemuel-key
storeFile=app/shemuel-release-key.keystore
```

⚠️ **Segurança:** Adicione ao `.gitignore`:
```bash
echo "keystore.properties" >> /app/frontend/android/.gitignore
echo "*.keystore" >> /app/frontend/android/.gitignore
```

### 2.2. Atualizar build.gradle

Edite `/app/frontend/android/app/build.gradle`:

```gradle
// No topo do arquivo, antes de 'android {'
def keystorePropertiesFile = rootProject.file("keystore.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}

android {
    ...
    
    // Adicionar dentro de 'android {'
    signingConfigs {
        release {
            if (keystorePropertiesFile.exists()) {
                keyAlias keystoreProperties['keyAlias']
                keyPassword keystoreProperties['keyPassword']
                storeFile file(keystoreProperties['storeFile'])
                storePassword keystoreProperties['storePassword']
            }
        }
    }
    
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

---

## 📦 Passo 3: Gerar AAB/APK de Release

### Opção A: Gerar AAB (App Bundle - Recomendado pela Google)

```bash
cd /app/frontend

# Build React
yarn build

# Sync Capacitor
npx cap sync android

# Gerar AAB
cd android
./gradlew bundleRelease

# AAB gerado em:
# app/build/outputs/bundle/release/app-release.aab
```

### Opção B: Gerar APK de Release

```bash
cd /app/frontend/android
./gradlew assembleRelease

# APK gerado em:
# app/build/outputs/apk/release/app-release.apk
```

**📝 Nota:** Google Play Store prefere AAB (App Bundle)

---

## 🎨 Passo 4: Preparar Assets da Loja

### 4.1. Ícone do App (Obrigatório)

Crie ícones em várias resoluções:
- 512x512 px (ícone da loja)
- 192x192 px
- 144x144 px
- 96x96 px
- 72x72 px
- 48x48 px

Coloque em: `/app/frontend/android/app/src/main/res/`

Ferramentas úteis:
- [Android Asset Studio](https://romannurik.github.io/AndroidAssetStudio/)
- [App Icon Generator](https://appicon.co/)

### 4.2. Feature Graphic (Obrigatório)

- Tamanho: 1024x500 px
- Formato: PNG ou JPG
- Sem transparência
- Representa seu app na loja

### 4.3. Screenshots (Mínimo 2, máximo 8)

- Celular: 320-3840 px (largura ou altura)
- Tablet (opcional): 7" ou 10"

Tire screenshots do app funcionando usando:
```bash
adb shell screencap -p /sdcard/screenshot.png
adb pull /sdcard/screenshot.png
```

---

## 🚀 Passo 5: Publicar na Play Console

### 5.1. Criar App na Play Console

1. Acesse [Google Play Console](https://play.google.com/console)
2. Clique em "Criar app"
3. Preencha:
   - Nome: "Shemuel Webview"
   - Idioma padrão: Português (Brasil)
   - Tipo: App ou Jogo
   - Gratuito ou Pago: Gratuito

### 5.2. Preencher Informações do App

**Configurar loja:**
- Descrição curta (80 caracteres)
- Descrição completa (4000 caracteres)
- Ícone do app (512x512)
- Feature graphic (1024x500)
- Screenshots (mínimo 2)

**Categorização:**
- Categoria: Produtividade / Ferramentas
- Tags (opcional)

**Detalhes de contato:**
- Email de suporte
- Site (opcional)
- Política de privacidade (se coleta dados)

### 5.3. Classificação de conteúdo

Preencha o questionário sobre o conteúdo do app.

### 5.4. Preços e distribuição

- Países disponíveis
- Declarações obrigatórias
- Consentimentos

### 5.5. Fazer Upload do AAB/APK

1. Vá em "Produção" → "Criar nova versão"
2. Faça upload do `app-release.aab`
3. Preencha "Notas da versão"
4. Clique em "Revisar versão"
5. Clique em "Iniciar implementação para produção"

---

## ⏱️ Processo de Revisão

- Tempo: 1-3 dias geralmente
- Google revisa o app
- Você receberá email quando:
  - App aprovado ✅
  - Ajustes necessários ⚠️
  - App rejeitado ❌

---

## 🔄 Atualizar o App

Para versões futuras:

```bash
# 1. Atualizar código
# Edite seus arquivos

# 2. Incrementar versão
# Edite android/app/build.gradle:
versionCode 2          # Incrementar
versionName "1.1"      # Atualizar

# 3. Build release
yarn build
npx cap sync android
cd android
./gradlew bundleRelease

# 4. Upload na Play Console
# Faça upload do novo AAB
```

---

## 📝 Checklist Completo

### Antes de Publicar:
- [ ] Keystore criada e backup feito
- [ ] Build de release funciona
- [ ] App testado em dispositivo real
- [ ] Ícones criados (512x512 + outros)
- [ ] Feature graphic criada (1024x500)
- [ ] Screenshots tirados (mínimo 2)
- [ ] Descrições escritas
- [ ] Email de suporte configurado
- [ ] Política de privacidade (se necessário)

### Na Play Console:
- [ ] Conta criada e taxa paga
- [ ] App criado
- [ ] Informações preenchidas
- [ ] Assets enviados
- [ ] Classificação de conteúdo completa
- [ ] Preços e distribuição configurados
- [ ] AAB/APK enviado
- [ ] Versão enviada para revisão

---

## 💰 Custos

- **Conta Developer:** $25 (uma vez, vitalício)
- **Publicação do app:** Gratuito
- **Atualizações:** Gratuito

---

## 🔗 Links Úteis

- [Play Console](https://play.google.com/console)
- [Guia de Lançamento](https://support.google.com/googleplay/android-developer/answer/9859152)
- [Requisitos de Asset](https://support.google.com/googleplay/android-developer/answer/1078870)
- [Políticas do Google Play](https://play.google.com/about/developer-content-policy/)

---

## 🆘 Problemas Comuns

### App rejeitado por política
→ Leia o email com motivos específicos
→ Ajuste conforme solicitado
→ Reenvie para revisão

### Erro ao assinar app
→ Verifique senhas no keystore.properties
→ Confirme que o arquivo .keystore existe

### Build falha
→ Limpe o projeto: `./gradlew clean`
→ Tente novamente

---

## ✅ Próximos Passos

Após publicação aprovada:
1. 🎉 App estará disponível na Play Store!
2. 📊 Monitore analytics no Play Console
3. 💬 Responda reviews dos usuários
4. 🔄 Faça atualizações regulares
5. 📢 Promova seu app!

---

**Boa sorte com sua publicação! 🚀**
