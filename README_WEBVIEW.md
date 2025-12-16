# 🌐 Shemuel Webview App

Aplicação Android que exibe o site https://shemuel.online em um webview nativo.

## 📱 Sobre o Projeto

Este é um aplicativo Android que funciona como um wrapper (webview) para o site Shemuel.AI. O app redireciona automaticamente para o site e carrega tudo no WebView nativo do Android, proporcionando uma experiência de app mobile sem restrições de iframe.

### Características:
- ✅ WebView nativo do Android (sem iframe)
- ✅ Redirecionamento automático para https://shemuel.online
- ✅ Tela de loading enquanto carrega
- ✅ Suporte completo a HTTPS e cookies
- ✅ Navegação nativa do site mantida
- ✅ Sem erro 419 ou restrições CSRF
- ✅ Compatível com Android 5.0+

## 🛠️ Tecnologias Utilizadas

- **Frontend:** React + Create React App
- **Mobile:** Capacitor 6.2.0
- **Platform:** Android
- **Build Tools:** Gradle, Android SDK

## 📂 Estrutura do Projeto

```
/app/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── WebView.jsx      # Componente principal do webview
│   │   │   └── WebView.css      # Estilos do webview
│   │   ├── App.js               # App principal
│   │   └── App.css              # Estilos globais
│   ├── android/                 # Projeto Android nativo gerado
│   ├── build/                   # Build de produção do React
│   ├── capacitor.config.json    # Configuração do Capacitor
│   └── package.json
├── ANDROID_BUILD_INSTRUCTIONS.md # Instruções de build
└── README_WEBVIEW.md            # Este arquivo
```

## 🚀 Como Usar

### Desenvolvimento Local

1. **Instalar dependências:**
```bash
cd /app/frontend
yarn install
```

2. **Rodar em modo desenvolvimento:**
```bash
yarn start
```

3. **Build da aplicação:**
```bash
yarn build
```

4. **Sincronizar com Android:**
```bash
npx cap sync android
```

5. **Abrir no Android Studio:**
```bash
npx cap open android
```

### Gerar APK

Consulte o arquivo `ANDROID_BUILD_INSTRUCTIONS.md` para instruções detalhadas sobre como gerar o APK Android.

**Resumo rápido:**
```bash
cd /app/frontend/android
./gradlew assembleDebug
```

O APK será gerado em: `android/app/build/outputs/apk/debug/app-debug.apk`

## ⚙️ Configuração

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

### Permissões Android (AndroidManifest.xml)
- `INTERNET` - Para acessar o site
- `usesCleartextTraffic` - Para permitir conteúdo HTTPS

## 📱 Instalação no Dispositivo

1. Transfira o APK para seu dispositivo Android
2. Habilite "Instalar de fontes desconhecidas" nas configurações
3. Abra o arquivo APK no dispositivo
4. Toque em "Instalar"
5. Aguarde a instalação concluir
6. Abra o app "Shemuel Webview" da gaveta de aplicativos

## 🎨 Personalização

### Mudar o site carregado:
Edite o arquivo `/app/frontend/src/components/WebView.jsx`:
```jsx
useEffect(() => {
  window.location.href = 'https://seu-site.com';  // Mude aqui
}, []);
```

### Mudar a cor de fundo:
Edite `/app/frontend/src/components/WebView.css`:
```css
.webview-container {
  background-color: #000000;  /* Mude a cor aqui */
}
```

### Mudar nome e ID do app:
Edite `capacitor.config.json`:
```json
{
  "appId": "com.seudominio.seuapp",
  "appName": "Seu App Nome"
}
```

Depois execute:
```bash
npx cap sync android
```

## 🐛 Troubleshooting

### O site não carrega no app
- Verifique sua conexão com internet
- Confirme que as permissões estão corretas no AndroidManifest.xml
- Teste se o site abre no navegador do celular
- Verifique se o redirecionamento no WebView.jsx está correto

### APK não instala no dispositivo
- Habilite "Fontes Desconhecidas" nas configurações
- Verifique se há espaço suficiente no dispositivo
- Tente desinstalar versões antigas do app primeiro

### Build falha
- Verifique se Java 17+ está instalado
- Confirme que o Android SDK está configurado
- Execute `yarn build` antes de `npx cap sync`

## 📚 Recursos Adicionais

- [Documentação React](https://react.dev/)
- [Documentação Capacitor](https://capacitorjs.com/docs)
- [Android Developer Guide](https://developer.android.com/)

## 📄 Licença

Este projeto é um wrapper para https://shemuel.online

---

**Desenvolvido com ❤️ usando React + Capacitor**
