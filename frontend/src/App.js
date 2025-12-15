import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import WebView from './components/WebView';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WebView />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;