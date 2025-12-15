import React from 'react';
import './WebView.css';

const WebView = () => {
  return (
    <div className="webview-container">
      <iframe
        src="https://shemuel.online"
        title="Shemuel Online"
        className="webview-iframe"
        allowFullScreen
      />
    </div>
  );
};

export default WebView;