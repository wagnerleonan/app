package com.shemuel.webview;

import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        // Configurar WebView para melhor compatibilidade
        WebView webView = getBridge().getWebView();
        WebSettings webSettings = webView.getSettings();
        
        // Habilitar JavaScript
        webSettings.setJavaScriptEnabled(true);
        
        // Habilitar DOM Storage
        webSettings.setDomStorageEnabled(true);
        
        // Habilitar Database
        webSettings.setDatabaseEnabled(true);
        
        // Habilitar Cache
        webSettings.setAppCacheEnabled(true);
        
        // Permitir acesso a arquivos
        webSettings.setAllowFileAccess(true);
        webSettings.setAllowContentAccess(true);
        
        // Configurar User Agent
        String userAgent = webSettings.getUserAgentString();
        webSettings.setUserAgentString(userAgent + " ShemueLApp");
        
        // Habilitar Mixed Content (HTTP e HTTPS)
        webSettings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        
        // Melhorar renderização
        webSettings.setLoadWithOverviewMode(true);
        webSettings.setUseWideViewPort(true);
        webSettings.setSupportZoom(true);
        webSettings.setBuiltInZoomControls(false);
        
        // Habilitar suporte a múltiplas janelas
        webSettings.setSupportMultipleWindows(true);
        webSettings.setJavaScriptCanOpenWindowsAutomatically(true);
    }
}
