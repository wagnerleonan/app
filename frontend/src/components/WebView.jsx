import React, { useEffect } from 'react';
import './WebView.css';

const WebView = () => {
  useEffect(() => {
    // Redirecionar para o site quando o app carregar
    // No Android, isso abrirá no WebView nativo do Capacitor
    window.location.href = 'https://shemuel.online';
  }, []);

  return (
    <div className="webview-container">
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Carregando Shemuel.AI...</p>
      </div>
    </div>
  );
};

export default WebView;